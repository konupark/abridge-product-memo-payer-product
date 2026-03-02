'use client';

import { useState } from 'react';
import { patient, encounter, claim, aiCodeCards, payerValidation, payerId, memberId } from '@/data/demoData';

// ── Metadata explorer tree data ────────────────────────────────────────────────
const MEAT_LABELS = { M: 'Monitor', E: 'Evaluate', A: 'Assess', T: 'Treat' };
const MEAT_COLORS = { M: 'bg-gray-100 text-gray-700', E: 'bg-purple-100 text-purple-700', A: 'bg-blue-100 text-blue-700', T: 'bg-green-100 text-green-700' };

const EVIDENCE_QUOTES = {
  'chf-M': 'SpO2 94% on room air · Weight 147 lbs (6 lbs above last visit 3 months ago) · sleeping with two pillows (up from baseline of one)',
  'chf-E': 'Crackles at bilateral lung bases · JVD present at 45 degrees · 2+ pitting edema bilateral lower extremities to the knee',
  'chf-A': 'Acute-on-chronic exacerbation precipitated by furosemide non-adherence × 2 weeks and resultant volume overload.',
  'chf-T': 'Plan: Increase furosemide to 80mg daily; strict daily weight monitoring; follow-up in 2 weeks.',
  'dm-M':  'Fasting glucose 138 mg/dL today. Last HbA1c 8.1% — 15 months overdue for reassessment.',
  'dm-E':  'Annual foot exam performed: sensation intact bilaterally, no ulcers or calluses noted.',
  'dm-A':  'Annual evaluation completed. Fasting glucose 138 mg/dL today. Last HbA1c 8.1% — 15 months overdue.',
  'dm-T':  'Plan: HbA1c ordered today; continue metformin 1000mg twice daily; annual retinal exam referral placed.',
  'ckd-M': 'Last eGFR 42 mL/min — now 13 months overdue for reassessment.',
  'ckd-E': 'Furosemide dose increase creates AKI risk — close renal monitoring required.',
  'ckd-A': 'Addressed in context of furosemide uptitration. CKD Stage 3, stable but elevated AKI risk.',
  'ckd-T': 'Plan: Urgent BMP today; recheck electrolytes and creatinine in 1 week.',
};

// ── Canned agent queries ───────────────────────────────────────────────────────
const CANNED = [
  { label: 'Verify HCC 85 completeness', query: 'Is HCC 85 (CHF Exacerbation, I50.9) documentation sufficient for risk adjustment submission?' },
  { label: 'Check MEAT for all HCCs', query: 'Verify MEAT criteria completeness across all three submitted HCCs: HCC 85, HCC 19, HCC 136.' },
  { label: 'Medical necessity for 99215', query: 'Does the note support 99215 E&M level billing? Is high-complexity MDM sufficiently documented?' },
  { label: 'RADV package — all HCCs', query: 'Generate a RADV audit submission package for HCC 85, HCC 19, and HCC 136.' },
];

const AGENT_RESPONSES = {
  'Is HCC 85 (CHF Exacerbation, I50.9) documentation sufficient for risk adjustment submission?': {
    status: 'approved',
    headline: 'HCC 85 — Documentation Sufficient',
    items: [
      { ok: true,  text: 'Monitor: SpO₂ 94%, +6 lb weight gain, orthopnea onset — documented' },
      { ok: true,  text: 'Evaluate: Crackles, 2+ pitting edema, JVD at 45° — physical exam documented' },
      { ok: true,  text: 'Assess: Acute-on-chronic exacerbation, furosemide non-adherence — clinical reasoning documented' },
      { ok: true,  text: 'Treat: Furosemide 40→80mg, 2-wk follow-up, ED precautions — plan documented' },
      { ok: true,  text: 'Face-to-face encounter: Annual Wellness, 01/15/2025, Lakeside Internal Medicine' },
      { ok: 'warn',text: 'Code specificity: I50.9 (unspecified) — CDI query sent to upgrade to I50.32 (diastolic, acute-on-chronic)' },
    ],
  },
  'Verify MEAT criteria completeness across all three submitted HCCs: HCC 85, HCC 19, HCC 136.': {
    status: 'approved',
    headline: 'All 3 HCCs — MEAT Criteria Met',
    items: [
      { ok: true,  text: 'HCC 85 (I50.9 CHF): M ✓ E ✓ A ✓ T ✓ — RAF 0.323' },
      { ok: true,  text: 'HCC 19 (E11.9 T2DM): M ✓ E ✓ A ✓ T ✓ — RAF 0.118' },
      { ok: 'warn',text: 'HCC 136 (N18.3 CKD): M ✓ E ✓ A ✓ T ✓ — BMP pending; RAF 0.237 pending lab confirmation' },
      { ok: true,  text: 'Total RAF captured: 0.678 (0.560 confirmed + 0.118 pending BMP)' },
      { ok: true,  text: 'All conditions evaluated during face-to-face encounter on 01/15/2025' },
    ],
  },
  'Does the note support 99215 E&M level billing? Is high-complexity MDM sufficiently documented?': {
    status: 'approved',
    headline: '99215 — High-Complexity MDM Supported',
    items: [
      { ok: true,  text: 'Problem complexity: 4 chronic conditions addressed including 1 acute exacerbation' },
      { ok: true,  text: 'Data reviewed: labs, medication reconciliation, social history documented' },
      { ok: true,  text: 'High-risk management: diuretic escalation in CKD Stage 3 with AKI risk' },
      { ok: true,  text: 'Risk of hospitalization explicitly documented with ED threshold criteria' },
      { ok: true,  text: 'Medical necessity: outpatient intensification rationale documented vs. inpatient threshold' },
      { ok: 'warn',text: 'Without Abridge ambient note: MDM documentation may not meet 99215 threshold → 99213 downcode risk ($297 → $112)' },
    ],
  },
  'Generate a RADV audit submission package for HCC 85, HCC 19, and HCC 136.': {
    status: 'radv',
    headline: 'RADV Package — Ready for Submission',
    items: [
      { ok: true, text: 'HCC 85: AI note + MEAT evidence + ambient transcript available' },
      { ok: true, text: 'HCC 19: AI note + annual evaluation documentation + labs available' },
      { ok: 'warn',text: 'HCC 136: AI note ready — BMP result pending before CMS submission' },
    ],
  },
};

// ── Metadata Explorer (left panel) ─────────────────────────────────────────────
function MetadataExplorer() {
  const [openDx, setOpenDx] = useState(null);
  const [openMeat, setOpenMeat] = useState(null); // 'chfM', 'dmE', etc.

  const dxMap = {
    chf: { code: 'I50.9', label: 'CHF Exacerbation', hcc: 'HCC 85', raf: '0.323', color: 'text-red-600', dot: 'bg-red-500', cardKey: 'chf' },
    dm:  { code: 'E11.9', label: 'T2DM', hcc: 'HCC 19',  raf: '0.118', color: 'text-emerald-700', dot: 'bg-emerald-500', cardKey: 'dm' },
    ckd: { code: 'N18.3', label: 'CKD Stage 3', hcc: 'HCC 136', raf: '0.237', color: 'text-amber-700', dot: 'bg-amber-500', cardKey: 'ckd' },
  };

  function getMeat(cardKey) {
    return aiCodeCards.find(c => c.id === cardKey)?.meat || [];
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 bg-white flex-shrink-0">
        <h2 className="font-bold text-sm text-abridge-dark">Metadata Explorer</h2>
        <p className="text-xs text-gray-400 mt-0.5">Navigate Chart → Encounter → Diagnoses → MEAT → Evidence</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">

        {/* Chart node */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-abridge-dark flex items-center justify-center shrink-0">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-abridge-dark">Chart — {claim.id}</p>
              <p className="text-xs text-gray-400">{patient.name} · MRN {patient.mrn} · {patient.insurance}</p>
            </div>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">{claim.amount}</span>
          </div>

          {/* Provider */}
          <div className="border-t border-gray-100 px-4 py-2.5 flex items-center gap-3 bg-blue-50/40">
            <div className="w-1 h-full bg-blue-300 rounded-full shrink-0" style={{ minHeight: 16 }} />
            <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center shrink-0">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-abridge-dark">{encounter.attendingPhysician}</p>
              <p className="text-xs text-gray-400">NPI {encounter.npi} · {encounter.facility}</p>
            </div>
          </div>

          {/* Encounter */}
          <div className="border-t border-gray-100 px-4 py-2.5 flex items-center gap-3 bg-purple-50/40">
            <div className="w-1 bg-purple-300 rounded-full shrink-0" style={{ minHeight: 16 }} />
            <div className="w-6 h-6 rounded-md bg-abridge-indigo flex items-center justify-center shrink-0">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-abridge-dark">{encounter.type}</p>
              <p className="text-xs text-gray-400">{encounter.date} · {encounter.facility}</p>
            </div>
          </div>

          {/* Patient */}
          <div className="border-t border-gray-100 px-4 py-2.5 flex items-center gap-3">
            <div className="w-1 bg-gray-300 rounded-full shrink-0" style={{ minHeight: 16 }} />
            <div className="w-6 h-6 rounded-md bg-gray-500 flex items-center justify-center shrink-0">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-abridge-dark">{patient.name} · {patient.age}F</p>
              <p className="text-xs text-gray-400">DOB {patient.dob} · {patient.insurance}</p>
            </div>
          </div>
        </div>

        {/* Diagnoses */}
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Diagnoses → HCC → MEAT → Evidence</p>
        {Object.entries(dxMap).map(([key, dx]) => {
          const isOpen = openDx === key;
          const meats = getMeat(dx.cardKey);
          return (
            <div key={key} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {/* DX header */}
              <button
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                onClick={() => setOpenDx(prev => prev === key ? null : key)}
              >
                <div className={`w-2 h-2 rounded-full shrink-0 ${dx.dot}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-abridge-dark">{dx.code}</span>
                    <span className={`text-xs font-semibold ${dx.color}`}>{dx.label}</span>
                  </div>
                  <p className="text-xs text-gray-400">{dx.hcc} · RAF {dx.raf}</p>
                </div>
                <span className="text-gray-400 text-xs">{isOpen ? '▾' : '▸'}</span>
              </button>

              {/* MEAT expansion */}
              {isOpen && (
                <div className="border-t border-gray-100">
                  {meats.map((m) => {
                    const meatKey = `${key}-${m.cat}`;
                    const isOpenMeat = openMeat === meatKey;
                    const quote = EVIDENCE_QUOTES[`${key}-${m.cat}`];
                    return (
                      <div key={m.cat} className="border-b border-gray-50 last:border-0">
                        <button
                          className="w-full px-4 py-2.5 flex items-start gap-2.5 hover:bg-gray-50 transition-colors text-left"
                          onClick={() => setOpenMeat(prev => prev === meatKey ? null : meatKey)}
                        >
                          <span className={`shrink-0 text-xs font-bold px-1.5 py-0.5 rounded font-mono mt-0.5 ${MEAT_COLORS[m.cat]}`}>{m.cat}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-700">{MEAT_LABELS[m.cat]}</p>
                            <p className="text-xs text-gray-500 leading-tight">{m.text}</p>
                          </div>
                          {quote && <span className="text-gray-300 text-xs shrink-0 mt-0.5">{isOpenMeat ? '▾' : '▸'}</span>}
                        </button>

                        {/* Evidence line */}
                        {isOpenMeat && quote && (
                          <div className="mx-4 mb-2.5 bg-gray-50 border border-gray-200 rounded-lg p-2.5">
                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1" style={{ fontSize: '9px' }}>Direct from note</p>
                            <p className="text-xs text-abridge-teal font-mono leading-relaxed">&ldquo;{quote}&rdquo;</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Payer Agent (right panel) ──────────────────────────────────────────────────
function PayerAgent() {
  const [query, setQuery]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [response, setResponse] = useState(null);
  const [approved, setApproved] = useState(false);
  const [activeTab, setActiveTab] = useState('agent'); // agent | radv | api
  const [loadingApi, setLoadingApi] = useState(false);
  const [apiResponse, setApiResponse] = useState(false);

  function runQuery(q) {
    const text = q || query;
    if (!text.trim()) return;
    setQuery(text);
    setLoading(true);
    setResponse(null);
    setTimeout(() => {
      setLoading(false);
      setResponse(AGENT_RESPONSES[text] || {
        status: 'approved',
        headline: 'Analysis Complete',
        items: [
          { ok: true,  text: 'Clinical documentation reviewed against submitted query.' },
          { ok: true,  text: 'MEAT criteria satisfied across all documented conditions.' },
          { ok: 'warn',text: 'One CDI query outstanding — pending physician response.' },
        ],
      });
    }, 1100);
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 bg-white flex-shrink-0">
        <h2 className="font-bold text-sm text-abridge-dark">Payer Intelligence Engine</h2>
        <div className="flex gap-1 mt-2">
          {[
            { id: 'agent', label: 'Agent Query' },
            { id: 'radv',  label: 'RADV Audit' },
            { id: 'api',   label: 'Internal API' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-xs px-3 py-1 rounded-md font-semibold transition-all ${
                activeTab === tab.id ? 'bg-abridge-indigo text-white' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3">

        {/* ── Agent Query ── */}
        {activeTab === 'agent' && (
          <>
            {/* Quick chips */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Quick Queries</p>
              <div className="flex flex-wrap gap-2">
                {CANNED.map(c => (
                  <button
                    key={c.label}
                    onClick={() => runQuery(c.query)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full border border-abridge-indigo/30 text-abridge-indigo bg-abridge-indigo/5 hover:bg-abridge-indigo/10 transition-all"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Free-form input */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-3">
              <label className="block text-xs font-bold text-abridge-dark mb-2 uppercase tracking-wide">Custom Query</label>
              <textarea
                value={query}
                onChange={e => setQuery(e.target.value)}
                rows={3}
                placeholder="Ask anything about this patient's clinical metadata, documentation quality, or claim…"
                className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-abridge-indigo resize-none leading-relaxed"
              />
              <button
                onClick={() => runQuery()}
                disabled={loading || !query.trim()}
                className="mt-2 abridge-btn-primary text-xs flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                    Analyzing…
                  </>
                ) : (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.88 5.76a1 1 0 00.95.69H21l-5.12 3.72a1 1 0 00-.36 1.12L17.4 20l-5.12-3.72a1 1 0 00-1.17 0L6 20l1.88-5.71a1 1 0 00-.36-1.12L2 9.45h6.17a1 1 0 00.95-.69L12 3z"/></svg>
                    Run Agent
                  </>
                )}
              </button>
            </div>

            {/* Response */}
            {response && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-3">
                  {response.status === 'approved' ? (
                    <div className="w-5 h-5 rounded-full bg-abridge-teal flex items-center justify-center shrink-0">
                      <svg width="10" height="10" viewBox="0 0 20 20" fill="white"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-abridge-indigo flex items-center justify-center shrink-0">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                    </div>
                  )}
                  <p className="text-xs font-bold text-abridge-dark">{response.headline}</p>
                </div>
                <div className="space-y-1.5">
                  {response.items.map((item, i) => (
                    <div key={i} className={`flex items-start gap-2 px-3 py-2 rounded-lg border text-xs ${
                      item.ok === true   ? 'bg-green-50 border-green-100' :
                      item.ok === 'warn' ? 'bg-yellow-50 border-yellow-100' :
                                          'bg-red-50 border-red-100'
                    }`}>
                      {item.ok === true ? (
                        <svg width="12" height="12" viewBox="0 0 20 20" fill="#22c55e" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                      ) : item.ok === 'warn' ? (
                        <svg width="12" height="12" viewBox="0 0 20 20" fill="#f59e0b" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                      ) : (
                        <svg width="12" height="12" viewBox="0 0 20 20" fill="#ef4444" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                      )}
                      <p className="text-xs text-gray-700 leading-tight">{item.text}</p>
                    </div>
                  ))}
                </div>

                {/* Approve record button */}
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => setApproved(true)}
                    className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all ${
                      approved
                        ? 'bg-green-500 text-white cursor-default'
                        : 'bg-abridge-dark text-white hover:opacity-90 active:scale-95'
                    }`}
                  >
                    {approved ? (
                      <>
                        <svg width="12" height="12" viewBox="0 0 20 20" fill="white"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                        Record Approved — {patient.name}
                      </>
                    ) : (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
                        Approve — Documentation Sufficient
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── RADV Audit ── */}
        {activeTab === 'radv' && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-3">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B5BDB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                <p className="text-xs font-bold text-abridge-dark uppercase tracking-wide">RADV Audit Readiness — {patient.name}</p>
              </div>
              <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                With Abridge's clinical metadata layer, each HCC has structured MEAT evidence linked directly to note text — enabling instant RADV audit response instead of manual medical record searches.
              </p>
              <div className="space-y-2">
                {[
                  { hcc: 'HCC 85', code: 'I50.9', label: 'CHF Exacerbation', raf: '0.323', ready: true, note: 'Full MEAT + ambient transcript + AI note — 4/4 criteria met' },
                  { hcc: 'HCC 19', code: 'E11.9', label: 'T2DM', raf: '0.118', ready: true, note: 'Annual evaluation, foot exam, labs, care plan — 4/4 criteria met' },
                  { hcc: 'HCC 136', code: 'N18.3', label: 'CKD Stage 3', raf: '0.237', ready: false, note: 'BMP pending — submit after lab confirmation', pending: 'Awaiting BMP result' },
                ].map((row, i) => (
                  <div key={i} className={`rounded-xl border p-3 flex items-start gap-3 ${row.ready ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
                    {row.ready ? (
                      <svg width="16" height="16" viewBox="0 0 20 20" fill="#22c55e" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 20 20" fill="#f59e0b" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-abridge-indigo font-mono">{row.hcc}</span>
                        <span className="font-mono text-xs text-gray-500">{row.code}</span>
                        <span className="text-xs font-semibold text-abridge-dark">{row.label}</span>
                        <span className="ml-auto text-xs font-bold text-abridge-dark">RAF {row.raf}</span>
                      </div>
                      <p className="text-xs text-gray-600">{row.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Generate package */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <p className="text-xs font-bold text-abridge-dark mb-2">Generate RADV Submission Package</p>
              <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                Instantly compile supporting documentation for CMS review — AI note, MEAT evidence, and direct note excerpts per HCC.
              </p>
              <div className="space-y-1.5 mb-3">
                {['HCC 85 — I50.9 CHF', 'HCC 19 — E11.9 T2DM', 'HCC 136 — N18.3 CKD'].map((label, i) => (
                  <label key={i} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked={i < 2} className="rounded text-abridge-indigo" />
                    <span className="text-xs text-gray-700 font-medium">{label}</span>
                    {i === 2 && <span className="text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200">Pending BMP</span>}
                  </label>
                ))}
              </div>
              <button
                onClick={() => {
                  // simulate package generation
                  const btn = document.getElementById('radv-btn');
                  if (btn) { btn.textContent = '✓ Package Generated — Ready for CMS'; btn.className = btn.className.replace('bg-brand-red', 'bg-green-500'); }
                }}
                id="radv-btn"
                className="w-full text-xs font-bold py-2 rounded-xl bg-brand-red text-white hover:opacity-90 active:scale-95 transition-all"
              >
                Generate RADV Package
              </button>
            </div>
          </>
        )}

        {/* ── Internal API ── */}
        {activeTab === 'api' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <h3 className="text-xs font-bold text-abridge-dark uppercase tracking-wide mb-3">Connect Internal Eligibility API</h3>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: 'Payer ID',        value: payerId },
                { label: 'Member ID',       value: memberId },
                { label: 'NPI',             value: encounter.npi },
                { label: 'Date of Service', value: encounter.dos },
              ].map(({ label, value }) => (
                <div key={label}>
                  <label className="block text-xs text-gray-500 mb-1">{label}</label>
                  <input
                    type="text"
                    defaultValue={value}
                    className="w-full text-xs border border-gray-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-abridge-indigo font-mono"
                  />
                </div>
              ))}
            </div>
            <div className="mb-3">
              <label className="block text-xs text-gray-500 mb-1">API Endpoint</label>
              <input
                type="text"
                defaultValue="https://api.bcbs-ma.internal/v2/eligibility"
                className="w-full text-xs border border-gray-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-abridge-indigo font-mono"
              />
            </div>
            <button
              onClick={() => { setLoadingApi(true); setTimeout(() => { setLoadingApi(false); setApiResponse(true); }, 900); }}
              disabled={loadingApi}
              className="text-xs font-semibold border border-abridge-dark text-abridge-dark px-4 py-1.5 rounded hover:bg-gray-50 transition-colors flex items-center gap-2 mb-3"
            >
              {loadingApi ? (
                <><svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Testing…</>
              ) : (
                <><svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>Test Endpoint</>
              )}
            </button>
            {apiResponse && (
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded font-mono">200 OK</span>
                  <span className="text-xs text-gray-400">application/json</span>
                </div>
                <pre className="text-xs bg-gray-900 text-green-400 rounded-lg p-3 overflow-x-auto font-mono leading-relaxed max-h-52 overflow-y-auto">
{JSON.stringify({
  claimId: claim.id, memberId, eligibilityStatus: 'Active',
  planType: 'Medicare Advantage PPO', planYear: 2025,
  hccSubmitted: ['HCC 85','HCC 19','HCC 136'],
  totalRafWeight: 0.678,
  documentationStatus: 'Sufficient — MEAT criteria satisfied',
  claimRecommendation: 'APPROVE',
}, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function PayerIntelligenceView() {
  return (
    <div className="flex h-full">
      {/* Metadata Explorer — 52% */}
      <div className="w-[52%] border-r border-gray-200 overflow-hidden">
        <MetadataExplorer />
      </div>
      {/* Payer Agent — 48% */}
      <div className="flex-1 overflow-hidden">
        <PayerAgent />
      </div>
    </div>
  );
}
