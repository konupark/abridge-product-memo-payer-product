'use client';

import { useState, useEffect } from 'react';
import { aiCodeCards, patient, encounter, claim, procedures } from '@/data/demoData';

// ── CDI Query Modal ────────────────────────────────────────────────────────────
function CdiModal({ card, onClose, onSend }) {
  const [text, setText] = useState(card.cdiQuery || '');
  const [sent, setSent] = useState(false);

  function handleSend() {
    setSent(true);
    setTimeout(() => {
      onSend(card.id);
      onClose();
    }, 900);
  }

  // Close on backdrop click or Escape
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const c = COLOR[card.colorKey];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(26,26,46,0.55)', backdropFilter: 'blur(2px)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-white bg-amber-500 px-2 py-0.5 rounded-full">CDI Query</span>
              <span className="font-mono text-xs font-bold text-abridge-dark bg-gray-100 px-1.5 py-0.5 rounded">{card.code}</span>
              <span className="text-xs font-semibold text-abridge-dark">{card.label}</span>
            </div>
            <div className="text-xs text-gray-400 space-y-0.5">
              <p><span className="font-semibold text-gray-500">To:</span> {encounter.attendingPhysician}</p>
              <p><span className="font-semibold text-gray-500">Re:</span> {patient.name} · MRN {patient.mrn} · DOS {encounter.date}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-gray-500 transition-colors shrink-0 mt-0.5"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
            </svg>
          </button>
        </div>

        {/* Abridge tip */}
        <div className="mx-5 mt-3 flex items-start gap-2 bg-abridge-mint/60 border border-abridge-teal/20 rounded-lg px-3 py-2">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2BB5A0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
            <path d="M12 3l1.88 5.76a1 1 0 00.95.69H21l-5.12 3.72a1 1 0 00-.36 1.12L17.4 20l-5.12-3.72a1 1 0 00-1.17 0L6 20l1.88-5.71a1 1 0 00-.36-1.12L2 9.45h6.17a1 1 0 00.95-.69L12 3z"/>
          </svg>
          <p className="text-xs text-abridge-teal leading-relaxed">
            Abridge pre-drafted this query from the ambient note evidence. Edit freely before sending.
          </p>
        </div>

        {/* Query textarea */}
        <div className="px-5 py-3">
          <p className="text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Query Text</p>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            rows={10}
            className="w-full text-xs text-gray-700 leading-relaxed border border-gray-200 rounded-xl px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-abridge-indigo/30 focus:border-abridge-indigo/50 font-mono"
            spellCheck={false}
          />
        </div>

        {/* Footer */}
        <div className="px-5 pb-4 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="text-xs font-semibold text-gray-500 px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={sent}
            className={`flex items-center gap-2 text-xs font-bold px-5 py-2 rounded-lg transition-all ${
              sent
                ? 'bg-green-500 text-white cursor-default'
                : 'bg-brand-red text-white hover:opacity-90 active:scale-95'
            }`}
          >
            {sent ? (
              <>
                <svg width="12" height="12" viewBox="0 0 20 20" fill="white"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                Query Sent
              </>
            ) : (
              <>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
                Send to Dr. {encounter.attendingPhysician.split(' ').pop()}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

const MEAT_STYLE = {
  M: 'bg-gray-100 text-gray-600',
  E: 'bg-purple-100 text-purple-700',
  A: 'bg-blue-100 text-blue-700',
  T: 'bg-green-100 text-green-700',
};

const COLOR = {
  blue:  { border: '#93C5FD', badge: 'bg-blue-50 text-blue-700 border-blue-200',   dot: '#3B82F6', ring: 'ring-blue-400'   },
  teal:  { border: '#6EE7B7', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: '#10B981', ring: 'ring-emerald-400' },
  amber: { border: '#FCD34D', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: '#F59E0B', ring: 'ring-amber-400'  },
};

// ── HCC Risk Capture panel ─────────────────────────────────────────────────────
function HccPanel({ activeCode }) {
  const [queryModal, setQueryModal] = useState(null); // card object or null
  const [sentQueries, setSentQueries] = useState(new Set());
  const totalRaf = aiCodeCards.reduce((sum, c) => sum + parseFloat(c.raf), 0).toFixed(3);

  function openQuery(card) { setQueryModal(card); }
  function closeQuery()    { setQueryModal(null); }
  function markSent(id)    { setSentQueries(prev => new Set([...prev, id])); }

  return (
    <div className="space-y-3">
      {/* RAF summary hero */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-gray-200">
          <div className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Without Abridge</p>
            </div>
            <p className="text-2xl font-black text-gray-400">0.000</p>
            <p className="text-xs text-gray-400 mt-1">RAF Score</p>
            <div className="mt-2 bg-red-50 border border-red-100 rounded-lg p-2">
              <p className="text-xs text-brand-red font-medium">3 HCCs undocumented → zero RAF capture</p>
            </div>
          </div>
          <div className="p-4 bg-abridge-mint/30">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-2 h-2 rounded-full bg-abridge-teal" />
              <p className="text-xs font-bold text-abridge-teal uppercase tracking-wide">With Abridge</p>
            </div>
            <p className="text-2xl font-black text-abridge-dark">{totalRaf}</p>
            <p className="text-xs text-gray-500 mt-1">RAF Score</p>
            <div className="mt-2 bg-green-50 border border-green-100 rounded-lg p-2">
              <p className="text-xs text-green-700 font-medium">3 HCCs documented with full MEAT criteria</p>
            </div>
          </div>
        </div>
        <div className="bg-abridge-dark px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2BB5A0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
            </svg>
            <p className="text-xs font-bold text-white">Abridge RAF capture</p>
          </div>
          <p className="text-lg font-black text-abridge-teal">+{totalRaf}</p>
        </div>
      </div>

      {/* HCC cards */}
      {aiCodeCards.map(card => {
        const c = COLOR[card.colorKey];
        const isActive = activeCode === card.id;
        return (
          <div
            key={card.id}
            className={`bg-white rounded-xl border shadow-sm p-3.5 transition-all ${isActive ? `ring-2 ${c.ring} shadow-md` : 'hover:shadow-md'}`}
            style={{ borderLeft: `3px solid ${c.border}` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs font-bold text-white bg-abridge-indigo px-1.5 py-0.5 rounded">ICD-10</span>
              <span className="font-mono text-xs font-bold text-abridge-dark bg-gray-100 px-1.5 py-0.5 rounded">{card.code}</span>
              <span className="text-xs font-semibold text-abridge-dark flex-1">{card.label}</span>
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full border ${c.badge}`}>{card.hccBadge}</span>
            </div>

            <div className="flex items-center gap-4 mb-2.5">
              <div className="flex items-center gap-1.5">
                <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${card.confidence}%`, backgroundColor: c.dot }} />
                </div>
                <span className="text-xs text-gray-500">{card.confidence}% confidence</span>
              </div>
              <span className="text-xs text-gray-400">RAF: <span className="font-bold text-abridge-dark">{card.raf}</span></span>
            </div>

            {/* MEAT */}
            <div className="space-y-1 mb-2.5">
              {card.meat.map((m, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <span className={`shrink-0 text-xs font-bold px-1.5 py-0.5 rounded font-mono mt-0.5 ${MEAT_STYLE[m.cat]}`}>{m.cat}</span>
                  <p className="text-xs text-gray-600 leading-tight">{m.text}</p>
                </div>
              ))}
            </div>

            {/* AI insight */}
            <div className="bg-abridge-mint rounded-lg p-2 mb-2.5 flex items-start gap-1.5">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2BB5A0" strokeWidth="2" className="shrink-0 mt-0.5">
                <path d="M12 3l1.88 5.76a1 1 0 00.95.69H21l-5.12 3.72a1 1 0 00-.36 1.12L17.4 20l-5.12-3.72a1 1 0 00-1.17 0L6 20l1.88-5.71a1 1 0 00-.36-1.12L2 9.45h6.17a1 1 0 00.95-.69L12 3z"/>
              </svg>
              <p className="text-xs text-abridge-teal leading-tight">{card.aiInsight}</p>
            </div>

            {/* Accept / CDI Query buttons */}
            <div className="flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg border bg-white border-gray-200 text-gray-500 hover:border-green-400 hover:text-green-600 transition-all">
                <svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                Accept
              </button>
              {sentQueries.has(card.id) ? (
                <div className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg border bg-green-50 border-green-200 text-green-700">
                  <svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                  Query Sent
                </div>
              ) : (
                <button
                  onClick={() => openQuery(card)}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg border bg-white border-amber-200 text-amber-600 hover:bg-amber-50 transition-all"
                >
                  <svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd"/></svg>
                  CDI Query
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* Modal */}
      {queryModal && (
        <CdiModal
          card={queryModal}
          onClose={closeQuery}
          onSend={markSent}
        />
      )}
    </div>
  );
}

// ── E&M Code panel ─────────────────────────────────────────────────────────────
function EmPanel() {
  const mainCpt = procedures?.[0];
  if (!mainCpt) return null;

  const mdmPoints = [
    { label: 'Multiple chronic conditions (CHF, T2DM, CKD)', met: true },
    { label: 'Acute-on-chronic exacerbation documented', met: true },
    { label: 'Extensive data review: labs, meds, social hx', met: true },
    { label: 'High-risk management: diuretic escalation in CKD', met: true },
    { label: 'Risk of hospitalization explicitly documented', met: true },
    { label: 'Addresses 4 conditions including 1 acute', met: true },
  ];

  return (
    <div className="space-y-3">
      {/* Hero */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-gray-200">
          <div className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Downcode Risk</p>
            </div>
            <p className="font-mono text-sm font-bold text-gray-400">{mainCpt.downcodeTo}</p>
            <p className="text-xs text-gray-400 mb-2">Low complexity — bare note</p>
            <p className="text-2xl font-black text-gray-400">${mainCpt.reimbursementDowncode}</p>
            <div className="mt-2 bg-red-50 border border-red-100 rounded-lg p-2">
              <p className="text-xs text-brand-red font-medium">MDM underdocumented → {mainCpt.downcodeTo}</p>
            </div>
          </div>
          <div className="p-4 bg-abridge-mint/30">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-2 h-2 rounded-full bg-abridge-teal" />
              <p className="text-xs font-bold text-abridge-teal uppercase tracking-wide">With Abridge</p>
            </div>
            <p className="font-mono text-sm font-bold text-abridge-dark">{mainCpt.cpt}</p>
            <p className="text-xs text-gray-500 mb-2">High complexity MDM</p>
            <p className="text-2xl font-black text-abridge-dark">${mainCpt.reimbursementFull}</p>
            <div className="mt-2 bg-green-50 border border-green-100 rounded-lg p-2">
              <p className="text-xs text-green-700 font-medium">Full MDM documented → {mainCpt.cpt}</p>
            </div>
          </div>
        </div>
        <div className="bg-abridge-dark px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2BB5A0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
            </svg>
            <p className="text-xs font-bold text-white">Revenue protected</p>
          </div>
          <p className="text-lg font-black text-abridge-teal">+${mainCpt.reimbursementFull - mainCpt.reimbursementDowncode}</p>
        </div>
      </div>

      {/* MDM checklist */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2BB5A0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
          </svg>
          <p className="text-xs font-bold text-abridge-dark uppercase tracking-wide">MDM Documentation — High Complexity</p>
        </div>
        <div className="space-y-1.5">
          {mdmPoints.map((p, i) => (
            <div key={i} className="flex items-start gap-2">
              <svg width="13" height="13" viewBox="0 0 20 20" fill="#22c55e" className="shrink-0 mt-0.5">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
              </svg>
              <p className="text-xs text-gray-600 leading-tight">{p.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 bg-orange-50 border border-orange-100 rounded-lg p-2.5">
          <p className="text-xs text-orange-700 font-semibold mb-1">Medical Necessity — {mainCpt.denialLabel}</p>
          <p className="text-xs text-gray-600 leading-relaxed">{mainCpt.mdmRationale}</p>
        </div>
      </div>
    </div>
  );
}

// ── Claim Readiness panel ──────────────────────────────────────────────────────
function ClaimReadiness() {
  const totalRaf = aiCodeCards.reduce((sum, c) => sum + parseFloat(c.raf), 0).toFixed(3);

  const checks = [
    { label: 'I50.9 CHF — annual MEAT criteria met',       result: 'pass', detail: 'SpO₂ 94%, crackles, edema, JVD, weight gain — all four MEAT elements documented' },
    { label: 'E11.9 T2DM — annual MEAT criteria met',      result: 'pass', detail: 'Fasting glucose, foot exam, HbA1c ordered, care plan updated — HCC 19 closed' },
    { label: 'N18.3 CKD — annual MEAT criteria met',       result: 'pass', detail: 'eGFR referenced, AKI risk documented, BMP ordered, clinical rationale for furosemide uptitration' },
    { label: '99215 E&M — MDM high-complexity justified',   result: 'pass', detail: 'Four conditions addressed; acute exacerbation; high-risk medication management; hospitalization risk documented' },
    { label: 'Medical necessity — outpatient threshold',    result: 'pass', detail: 'SpO₂ 94% preserved; intact mentation; inpatient threshold explicitly not met; return precautions documented' },
    { label: 'CDI query recommended — severity specificity',result: 'warn', detail: 'I50.9 (unspecified) could be upgraded to I50.32 (chronic diastolic, acute-on-chronic) for increased specificity. Query physician.' },
  ];

  return (
    <div className="space-y-2">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-3 mb-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-5 h-5 rounded-full bg-abridge-teal flex items-center justify-center shrink-0">
            <svg width="10" height="10" viewBox="0 0 20 20" fill="white"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
          </div>
          <p className="text-xs font-bold text-abridge-dark">Claim {claim.id} — Ready for Submission</p>
        </div>
        <p className="text-xs text-gray-500">5 of 6 checks passed. One CDI query recommended before submission.</p>
        <div className="mt-2 grid grid-cols-4 gap-2 text-center">
          {[
            { label: 'HCCs',    value: '3' },
            { label: 'RAF',     value: totalRaf },
            { label: 'E&M',     value: '99215' },
            { label: 'Claim',   value: claim.amount },
          ].map(item => (
            <div key={item.label} className="bg-gray-50 rounded-lg p-1.5">
              <p className="text-xs text-gray-400">{item.label}</p>
              <p className="text-sm font-black text-abridge-dark">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {checks.map((item, i) => {
        const isPass = item.result === 'pass';
        return (
          <div key={i} className={`flex items-start gap-2 px-3 py-2.5 rounded-xl border ${isPass ? 'bg-green-50 border-green-100' : 'bg-yellow-50 border-yellow-200'}`}>
            {isPass ? (
              <svg width="14" height="14" viewBox="0 0 20 20" fill="#22c55e" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 20 20" fill="#f59e0b" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
            )}
            <div>
              <p className="text-xs font-semibold text-abridge-dark">{item.label}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{item.detail}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function CodePanel({ activeCode }) {
  const [activeSection, setActiveSection] = useState('hcc');

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-200 bg-white flex-shrink-0">
        <h2 className="font-bold text-sm text-abridge-dark">Coding Intelligence</h2>
        <p className="text-xs text-gray-400 mt-0.5">{patient.name} · Outpatient · {encounter.date}</p>
        <div className="flex gap-1 mt-2">
          {[
            { id: 'hcc',      label: 'HCC Capture' },
            { id: 'em',       label: 'E&M Code' },
            { id: 'readiness',label: 'Claim Readiness' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`text-xs px-3 py-1 rounded-md font-semibold transition-all ${
                activeSection === tab.id ? 'bg-abridge-indigo text-white' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {activeSection === 'hcc'      && <HccPanel activeCode={activeCode} />}
        {activeSection === 'em'       && <EmPanel />}
        {activeSection === 'readiness'&& <ClaimReadiness />}
      </div>
    </div>
  );
}
