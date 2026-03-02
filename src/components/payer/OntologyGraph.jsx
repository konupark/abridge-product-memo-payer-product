'use client';

import { useState, useRef } from 'react';
import { patient, encounter, claim } from '@/data/demoData';

// ── Canvas ─────────────────────────────────────────────────────────────────────
const VB_W = 920;
const VB_H = 530;

// ── Mock encounter registry (simulated 5-patient practice panel) ───────────────
const MOCK_ENCOUNTERS = [
  { id: 'ENC-2025-0115', patient: 'Maria Rodriguez', age: '72F', date: '01/15/2025', type: 'Annual Wellness',    provider: 'Dr. Priya Patel', dx: ['I50.9',  'E11.9',  'N18.3']  },
  { id: 'ENC-2025-0118', patient: 'James Okafor',    age: '68M', date: '01/18/2025', type: 'Chronic Care Mgmt',  provider: 'Dr. James Chen',  dx: ['I50.32', 'N18.32']           },
  { id: 'ENC-2025-0122', patient: 'Linda Park',      age: '64F', date: '01/22/2025', type: 'Annual Wellness',    provider: 'Dr. Priya Patel', dx: ['E11.65', 'N18.3']            },
  { id: 'ENC-2025-0128', patient: 'Robert Torres',   age: '71M', date: '01/28/2025', type: 'Chronic Care Mgmt',  provider: 'Dr. James Chen',  dx: ['I50.9',  'E11.9']            },
  { id: 'ENC-2025-0203', patient: 'Susan Kim',       age: '66F', date: '02/03/2025', type: 'Office Visit',       provider: 'Dr. Priya Patel', dx: ['N18.32', 'E11.65']           },
];

// ── ICD-10 / HCC aggregate stats (mock 847-patient practice panel) ────────────
const HCC_STATS = {
  'I50.9':  { hcc: 85,  label: 'Heart Failure, unspecified',               encounters: 1247, meatAllPct: 64, meatPct: { M: 89, E: 82, A: 71, T: 94 } },
  'I50.32': { hcc: 85,  label: 'CHF, chronic diastolic, acute-on-chronic',  encounters: 389,  meatAllPct: 82, meatPct: { M: 94, E: 91, A: 85, T: 97 } },
  'E11.9':  { hcc: 19,  label: 'Type 2 Diabetes, unspecified',              encounters: 2103, meatAllPct: 51, meatPct: { M: 78, E: 67, A: 59, T: 88 } },
  'E11.65': { hcc: 19,  label: 'T2DM with hyperglycemia',                   encounters: 412,  meatAllPct: 73, meatPct: { M: 88, E: 79, A: 76, T: 93 } },
  'N18.3':  { hcc: 136, label: 'Chronic Kidney Disease, Stage 3',            encounters: 891,  meatAllPct: 58, meatPct: { M: 83, E: 74, A: 65, T: 86 } },
  'N18.32': { hcc: 136, label: 'CKD Stage 3b (eGFR 30–44)',                 encounters: 234,  meatAllPct: 75, meatPct: { M: 90, E: 81, A: 78, T: 92 } },
};

// ICD-10 code → graph DX node id
const CODE_TO_DX = {
  'I50.9': 'dx-chf', 'I50.32': 'dx-chf',
  'E11.9': 'dx-dm',  'E11.65': 'dx-dm',
  'N18.3': 'dx-ckd', 'N18.32': 'dx-ckd',
};

const MEAT_BAR_COLORS = { M: '#6B7280', E: '#7C3AED', A: '#2563EB', T: '#059669' };

// ── Search Panel ───────────────────────────────────────────────────────────────
function SearchPanel({ onSelectEncounter, onSelectCode, onTraverseToEncounters, selectedEncounterId, icdSearchCode }) {
  const [query, setQuery]                     = useState('');
  const [mode, setMode]                       = useState('encounter');
  const [encounterCodeFilter, setEncounterCodeFilter] = useState(null);

  const encResults = MOCK_ENCOUNTERS.filter(e => {
    if (encounterCodeFilter && !e.dx.includes(encounterCodeFilter)) return false;
    const q = query.toLowerCase();
    if (!q) return true;
    return (
      e.patient.toLowerCase().includes(q) ||
      e.id.toLowerCase().includes(q) ||
      e.type.toLowerCase().includes(q) ||
      e.provider.toLowerCase().includes(q) ||
      e.dx.some(d => d.toLowerCase().includes(q))
    );
  });

  const icdEntries = Object.entries(HCC_STATS).filter(([code, s]) => {
    const q = query.toLowerCase();
    if (!q) return true;
    return (
      code.toLowerCase().includes(q) ||
      s.label.toLowerCase().includes(q) ||
      String(s.hcc).includes(q)
    );
  });

  function handleTraverse(code) {
    setEncounterCodeFilter(code);
    setMode('encounter');
    setQuery('');
    onTraverseToEncounters(code);
  }

  function clearAll() {
    setQuery('');
    setEncounterCodeFilter(null);
    onTraverseToEncounters(null);
  }

  return (
    <div className="w-72 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col overflow-hidden">
      {/* Search input */}
      <div className="p-3 border-b border-gray-800 space-y-2">
        <div className="relative">
          <svg className="absolute left-2.5 top-2.5 text-gray-500 pointer-events-none" width="13" height="13" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"/>
          </svg>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={mode === 'encounter' ? 'Patient, date, provider…' : 'ICD-10, HCC #, description…'}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-8 pr-7 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-abridge-indigo transition-colors"
          />
          {(query || encounterCodeFilter) && (
            <button onClick={clearAll} className="absolute right-2 top-2.5 text-gray-500 hover:text-gray-300 transition-colors">
              <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
              </svg>
            </button>
          )}
        </div>

        {/* Mode tabs */}
        <div className="flex bg-gray-800 rounded-lg p-0.5">
          {[['encounter', 'Encounter'], ['icd', 'ICD-10 / HCC']].map(([id, label]) => (
            <button
              key={id}
              onClick={() => { setMode(id); setQuery(''); if (id === 'encounter') { /* keep code filter */ } }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                mode === id ? 'bg-abridge-indigo text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Active code filter chip */}
        {encounterCodeFilter && (
          <div className="flex items-center gap-1.5 text-xs bg-indigo-900/30 border border-indigo-700/40 rounded px-2 py-1">
            <svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor" className="text-abridge-indigo shrink-0">
              <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.553.894l-4 2A1 1 0 016 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd"/>
            </svg>
            <span className="text-indigo-300 font-mono font-semibold">{encounterCodeFilter}</span>
            <span className="text-gray-500">encounters</span>
            <button onClick={() => { setEncounterCodeFilter(null); onTraverseToEncounters(null); }} className="ml-auto text-gray-600 hover:text-gray-400 transition-colors">✕</button>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {mode === 'encounter' ? (
          <div className="p-2 space-y-1.5">
            <p className="text-xs text-gray-600 px-1 pt-1 pb-0.5">
              {encResults.length} encounter{encResults.length !== 1 ? 's' : ''}
              {encounterCodeFilter ? ` with ${encounterCodeFilter}` : ''}
            </p>
            {encResults.map(enc => (
              <button
                key={enc.id}
                onClick={() => onSelectEncounter(enc)}
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                  selectedEncounterId === enc.id
                    ? 'bg-indigo-900/40 border-abridge-indigo/60 shadow-sm'
                    : 'bg-gray-800/50 border-gray-700/40 hover:bg-gray-800 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-gray-500">{enc.id}</span>
                  <span className="text-xs text-gray-600">{enc.date}</span>
                </div>
                <p className="text-xs font-bold text-white">{enc.patient}</p>
                <p className="text-xs text-gray-400 mt-0.5">{enc.age} · {enc.type}</p>
                <p className="text-xs text-gray-500 mt-0.5">{enc.provider}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {enc.dx.map(d => (
                    <span
                      key={d}
                      className={`text-xs font-mono px-1.5 py-0.5 rounded border transition-colors ${
                        d === encounterCodeFilter
                          ? 'bg-indigo-800/60 border-indigo-600/60 text-indigo-200'
                          : 'bg-gray-700/80 border-gray-600/50 text-gray-300'
                      }`}
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </button>
            ))}
            {encResults.length === 0 && (
              <p className="text-xs text-gray-600 text-center py-8">No encounters match</p>
            )}
          </div>
        ) : (
          <div className="p-2 space-y-2">
            <p className="text-xs text-gray-600 px-1 pt-1 pb-0.5">
              {icdEntries.length} code{icdEntries.length !== 1 ? 's' : ''} · 847-pt panel
            </p>
            {icdEntries.map(([code, stats]) => {
              const allPct = stats.meatAllPct;
              const barColor = allPct >= 75 ? '#10B981' : allPct >= 60 ? '#F59E0B' : '#EF4444';
              const textColor = allPct >= 75 ? 'text-emerald-400' : allPct >= 60 ? 'text-amber-400' : 'text-red-400';
              const isSelected = icdSearchCode === code;
              return (
                <div
                  key={code}
                  onClick={() => onSelectCode(code)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-900/40 border-abridge-indigo/60 shadow-sm'
                      : 'bg-gray-800/50 border-gray-700/40 hover:bg-gray-800 hover:border-gray-600'
                  }`}
                >
                  {/* Code + HCC header */}
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-mono font-bold text-white">{code}</span>
                    <span className="text-xs font-mono text-gray-500 bg-gray-700 px-1.5 py-0.5 rounded">HCC {stats.hcc}</span>
                  </div>
                  <p className="text-xs text-gray-300 leading-snug mb-2">{stats.label}</p>

                  {/* All-MEAT bar */}
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 bg-gray-700 rounded-full h-1.5 overflow-hidden">
                      <div className="h-1.5 rounded-full transition-all" style={{ width: `${allPct}%`, backgroundColor: barColor }} />
                    </div>
                    <span className={`text-xs font-bold shrink-0 ${textColor}`}>{allPct}%</span>
                  </div>
                  <p className="text-gray-600 mb-1.5" style={{ fontSize: '9px' }}>with all MEAT criteria documented</p>

                  {/* Per-criterion mini bars */}
                  <div className="grid grid-cols-4 gap-1 mb-2.5">
                    {Object.entries(stats.meatPct).map(([cat, pct]) => (
                      <div key={cat} className="text-center">
                        <p className="text-gray-500 mb-0.5" style={{ fontSize: '9px', fontFamily: 'monospace' }}>{cat}</p>
                        <div className="bg-gray-700 rounded-sm h-1 overflow-hidden mb-0.5">
                          <div className="h-1 rounded-sm" style={{ width: `${pct}%`, backgroundColor: MEAT_BAR_COLORS[cat] }} />
                        </div>
                        <p className="text-gray-500" style={{ fontSize: '9px' }}>{pct}%</p>
                      </div>
                    ))}
                  </div>

                  {/* Encounter count + traverse */}
                  <div className="flex items-center justify-between border-t border-gray-700/50 pt-1.5">
                    <span className="text-gray-600" style={{ fontSize: '10px' }}>
                      {stats.encounters.toLocaleString()} encounters
                    </span>
                    <button
                      onClick={e => { e.stopPropagation(); handleTraverse(code); }}
                      className="text-abridge-indigo hover:text-indigo-300 font-semibold transition-colors"
                      style={{ fontSize: '10px' }}
                    >
                      View encounters →
                    </button>
                  </div>
                </div>
              );
            })}
            {icdEntries.length === 0 && (
              <p className="text-xs text-gray-600 text-center py-8">No codes match</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── MEAT evidence data per diagnosis ──────────────────────────────────────────
const MEAT_DATA = {
  chf: {
    m: { sublabel: 'SpO₂ 94%; +6 lb wt gain', summary: 'SpO₂ 94% on room air; 6 lb weight gain above last visit; 2-pillow orthopnea (new onset); ankle swelling ×10 days.', quote: 'Vitals: BP 158/92 mmHg · HR 88 bpm · RR 18 · SpO2 94% on room air · Weight 147 lbs (6 lbs above last visit 3 months ago)' },
    e: { sublabel: 'Crackles, edema, JVD', summary: 'Crackles bilateral lung bases; 2+ pitting edema to knee; JVD at 45°; RR 18; BP 158/92 — documented via ambient exam capture.', quote: 'Cardiovascular: Regular rate and rhythm; JVD present at 45 degrees | Pulmonary: Crackles at bilateral lung bases; no wheezing | Extremities: 2+ pitting edema bilateral lower extremities to the knee' },
    a: { sublabel: 'Acute-on-chronic exac.', summary: 'Acute-on-chronic exacerbation precipitated by furosemide non-adherence ×2 weeks and resultant volume overload. NYHA Class III.', quote: 'Acute-on-chronic exacerbation precipitated by furosemide non-adherence × 2 weeks and resultant volume overload. SpO2 94% on room air with bilateral crackles, 2+ pitting edema, and JVD confirm hemodynamic significance.' },
    t: { sublabel: 'Furosemide ↑ 40→80mg', summary: 'Furosemide increased 40→80mg daily; strict daily weight monitoring; follow-up in 2 weeks; ED precautions documented (SpO₂ <92%).', quote: 'Plan: Increase furosemide to 80mg daily; strict daily weight monitoring; follow-up in 2 weeks. Return precautions documented: SpO2 <92% or weight gain >3 lbs in 24 hours → ED.' },
  },
  dm: {
    m: { sublabel: 'Glucose 138; HbA1c 8.1%', summary: 'Fasting glucose 138 mg/dL today. Last HbA1c 8.1% — 15 months overdue for reassessment.', quote: 'Annual evaluation completed. Fasting glucose 138 mg/dL today. Last HbA1c 8.1% — 15 months overdue for reassessment.' },
    e: { sublabel: 'Annual foot exam', summary: 'Annual foot exam performed: sensation intact bilaterally, no ulcers or calluses noted.', quote: 'Annual foot exam performed: sensation intact bilaterally, no ulcers or calluses noted.' },
    a: { sublabel: 'T2DM suboptimally ctrl', summary: 'T2DM suboptimally controlled; annual reassessment overdue. HbA1c care gap identified by Abridge mid-visit and surfaced to physician.', quote: 'Annual evaluation completed. Fasting glucose 138 mg/dL today. Last HbA1c 8.1% — 15 months overdue for reassessment. No hypoglycemic episodes reported.' },
    t: { sublabel: 'HbA1c ordered; retinal ref', summary: 'HbA1c ordered today; continue metformin 1000mg BID; annual retinal exam referral placed.', quote: 'Plan: HbA1c ordered today; continue metformin 1000mg twice daily; annual retinal exam referral placed.' },
  },
  ckd: {
    m: { sublabel: 'eGFR 42 (13 mo ago)', summary: 'Last eGFR 42 mL/min — 13 months overdue for reassessment. Furosemide uptitration increases AKI risk.', quote: 'Last eGFR 42 mL/min — now 13 months overdue for reassessment. Furosemide dose increase creates AKI risk — close renal monitoring required.' },
    e: { sublabel: 'AKI risk w/ diuretic chg', summary: 'Clinically relevant to furosemide dose change; electrolyte and creatinine monitoring required. Urgent BMP ordered.', quote: 'Addressed in context of furosemide uptitration. Last eGFR 42 mL/min — now 13 months overdue for reassessment. Furosemide dose increase creates AKI risk — close renal monitoring required.' },
    a: { sublabel: 'CKD Stage 3, AKI risk↑', summary: 'CKD Stage 3, stable but elevated AKI risk with diuretic increase. Addressed in context of furosemide uptitration.', quote: 'Chronic Kidney Disease, Stage 3 (N18.3) — HCC 136\nAddressed in context of furosemide uptitration. Last eGFR 42 mL/min — now 13 months overdue for reassessment.' },
    t: { sublabel: 'Urgent BMP; 1-wk recheck', summary: 'Urgent BMP today; recheck electrolytes and creatinine in 1 week to monitor furosemide uptitration.', quote: 'Plan: Urgent BMP today; recheck electrolytes and creatinine in 1 week.' },
  },
};

// ── Static node metadata ───────────────────────────────────────────────────────
const STATIC_META = {
  chart:    { label: 'Chart',     sublabel: claim.id,                    detail: patient.name,                    color: '#1E3A5F', w: 120, h: 50 },
  provider: { label: 'Provider',  sublabel: encounter.attendingPhysician, detail: `NPI ${encounter.npi}`,          color: '#1D4ED8', w: 115, h: 50 },
  encounter:{ label: 'Encounter', sublabel: encounter.type,              detail: encounter.date,                  color: '#6B5BDB', w: 118, h: 50 },
  patient:  { label: 'Patient',   sublabel: patient.name,                detail: `${patient.age}F · Medicare Adv.`, color: '#374151', w: 110, h: 48 },
  'dx-chf': { label: 'I50.9',    sublabel: 'CHF Exacerbation',          detail: 'HCC 85 · RAF 0.323',            color: '#B91C1C', w: 110, h: 50, isDx: true, dxId: 'chf' },
  'dx-dm':  { label: 'E11.9',    sublabel: 'T2DM',                      detail: 'HCC 19 · RAF 0.118',            color: '#0F766E', w: 100, h: 50, isDx: true, dxId: 'dm'  },
  'dx-ckd': { label: 'N18.3',    sublabel: 'CKD Stage 3',               detail: 'HCC 136 · RAF 0.237',           color: '#B45309', w: 100, h: 50, isDx: true, dxId: 'ckd' },
};

const MEAT_W = 88; const MEAT_H = 42;
const MEAT_COLORS = { m: '#374151', e: '#5B21B6', a: '#1E40AF', t: '#065F46' };
const MEAT_LABELS = { m: 'Monitor', e: 'Evaluate', a: 'Assess', t: 'Treat' };
const MEAT_CATS   = { m: 'M', e: 'E', a: 'A', t: 'T' };

function meatMeta(nodeId) {
  const [dxId, cat] = nodeId.split('-');
  const data = MEAT_DATA[dxId]?.[cat];
  if (!data) return null;
  return { ...data, label: MEAT_LABELS[cat], cat: MEAT_CATS[cat], color: MEAT_COLORS[cat], w: MEAT_W, h: MEAT_H, isMeat: true, dxId };
}

const MEAT_NODE_GROUPS = {
  chf: ['chf-m', 'chf-e', 'chf-a', 'chf-t'],
  dm:  ['dm-m',  'dm-e',  'dm-a',  'dm-t'],
  ckd: ['ckd-m', 'ckd-e', 'ckd-a', 'ckd-t'],
};

// ── Initial positions ──────────────────────────────────────────────────────────
const INIT_POS = {
  chart:    { x: 400, y: 18 },
  provider: { x: 90,  y: 115 },
  encounter:{ x: 451, y: 115 },
  patient:  { x: 245, y: 215 },
  'dx-chf': { x: 395, y: 215 },
  'dx-dm':  { x: 525, y: 215 },
  'dx-ckd': { x: 655, y: 215 },
  // CHF MEAT
  'chf-m':  { x: 275, y: 315 },
  'chf-e':  { x: 370, y: 315 },
  'chf-a':  { x: 465, y: 315 },
  'chf-t':  { x: 560, y: 315 },
  // DM MEAT
  'dm-m':   { x: 425, y: 315 },
  'dm-e':   { x: 520, y: 315 },
  'dm-a':   { x: 615, y: 315 },
  'dm-t':   { x: 710, y: 315 },
  // CKD MEAT
  'ckd-m':  { x: 555, y: 315 },
  'ckd-e':  { x: 650, y: 315 },
  'ckd-a':  { x: 745, y: 315 },
  'ckd-t':  { x: 820, y: 315 },
};

// ── Static edges ───────────────────────────────────────────────────────────────
const STATIC_EDGES = [
  { from: 'chart',    to: 'provider',  label: 'billed by' },
  { from: 'chart',    to: 'encounter', label: 'contains' },
  { from: 'encounter',to: 'patient',   label: 'for' },
  { from: 'encounter',to: 'dx-chf',   label: 'diagnosis' },
  { from: 'encounter',to: 'dx-dm',    label: 'diagnosis' },
  { from: 'encounter',to: 'dx-ckd',   label: 'diagnosis' },
];

const MEAT_EDGE_MAP = {
  chf: [
    { from: 'dx-chf', to: 'chf-m' }, { from: 'dx-chf', to: 'chf-e' },
    { from: 'dx-chf', to: 'chf-a' }, { from: 'dx-chf', to: 'chf-t' },
  ],
  dm: [
    { from: 'dx-dm', to: 'dm-m' }, { from: 'dx-dm', to: 'dm-e' },
    { from: 'dx-dm', to: 'dm-a' }, { from: 'dx-dm', to: 'dm-t' },
  ],
  ckd: [
    { from: 'dx-ckd', to: 'ckd-m' }, { from: 'dx-ckd', to: 'ckd-e' },
    { from: 'dx-ckd', to: 'ckd-a' }, { from: 'dx-ckd', to: 'ckd-t' },
  ],
};

// ── Helpers ────────────────────────────────────────────────────────────────────
function getNodeMeta(nodeId) {
  return STATIC_META[nodeId] || meatMeta(nodeId);
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function OntologyGraph() {
  const [positions, setPositions]       = useState(INIT_POS);
  const [expandedDx, setExpandedDx]     = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [drag, setDrag]                 = useState(null);
  const [didDrag, setDidDrag]           = useState(false);
  // Search-driven highlights
  const [highlightedNodes, setHighlightedNodes]     = useState(new Set());
  const [selectedEncounterId, setSelectedEncounterId] = useState(null);
  const [icdSearchCode, setIcdSearchCode]           = useState(null);
  const svgRef = useRef(null);

  // ── Search handlers ──────────────────────────────────────────────────────────
  function handleSelectEncounter(enc) {
    setSelectedEncounterId(enc.id);
    const nodes = new Set(['encounter']);
    enc.dx.forEach(code => { const n = CODE_TO_DX[code]; if (n) nodes.add(n); });
    setHighlightedNodes(nodes);
    setExpandedDx(null);
    setSelectedNode(null);
    setIcdSearchCode(null);
  }

  function handleSelectCode(code) {
    setIcdSearchCode(prev => prev === code ? null : code);
    const dxNode = CODE_TO_DX[code];
    if (dxNode) {
      setHighlightedNodes(new Set([dxNode]));
      setExpandedDx(dxNode.replace('dx-', ''));
    }
    setSelectedEncounterId(null);
    setSelectedNode(null);
  }

  function handleTraverseToEncounters(code) {
    if (!code) {
      setHighlightedNodes(new Set());
      setSelectedEncounterId(null);
      setIcdSearchCode(null);
    }
  }

  // ── Drag & drop ──────────────────────────────────────────────────────────────
  function toSVG(clientX, clientY) {
    const rect = svgRef.current.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (VB_W / rect.width),
      y: (clientY - rect.top)  * (VB_H / rect.height),
    };
  }

  function onNodePointerDown(e, nodeId) {
    e.stopPropagation();
    const { x, y } = toSVG(e.clientX, e.clientY);
    setDrag({ nodeId, startSVGX: x, startSVGY: y, origX: positions[nodeId].x, origY: positions[nodeId].y });
    setDidDrag(false);
  }

  function onSVGPointerMove(e) {
    if (!drag) return;
    const { x, y } = toSVG(e.clientX, e.clientY);
    const dx = x - drag.startSVGX;
    const dy = y - drag.startSVGY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) setDidDrag(true);
    setPositions(prev => ({
      ...prev,
      [drag.nodeId]: { x: drag.origX + dx, y: drag.origY + dy },
    }));
  }

  function onSVGPointerUp() { setDrag(null); }

  function onNodeClick(nodeId) {
    if (didDrag) return;
    const meta = getNodeMeta(nodeId);
    if (meta?.isDx) {
      setExpandedDx(prev => prev === meta.dxId ? null : meta.dxId);
      setSelectedNode(null);
    } else if (meta?.isMeat) {
      setSelectedNode(prev => prev === nodeId ? null : nodeId);
    } else {
      setSelectedNode(prev => prev === nodeId ? null : nodeId);
    }
  }

  function edgePts(fromId, toId) {
    const fp = positions[fromId], tp = positions[toId];
    const fm = getNodeMeta(fromId), tm = getNodeMeta(toId);
    if (!fp || !tp || !fm || !tm) return null;
    const x1 = fp.x + fm.w / 2, y1 = fp.y + fm.h / 2;
    const x2 = tp.x + tm.w / 2, y2 = tp.y + tm.h / 2;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return null;
    const pad = tm.h / 2 + 3;
    return { x1, y1, x2: x2 - (dx / len) * pad, y2: y2 - (dy / len) * pad };
  }

  function renderNode(nodeId) {
    const pos  = positions[nodeId];
    const meta = getNodeMeta(nodeId);
    if (!pos || !meta) return null;

    const isSelected  = selectedNode === nodeId;
    const isExpanded  = meta.isDx && expandedDx === meta.dxId;
    const isHighlight = highlightedNodes.has(nodeId);
    const pulse = isSelected || isExpanded || isHighlight;

    return (
      <g
        key={nodeId}
        style={{ cursor: drag?.nodeId === nodeId ? 'grabbing' : 'grab' }}
        onPointerDown={e => onNodePointerDown(e, nodeId)}
        onClick={() => onNodeClick(nodeId)}
      >
        {/* glow ring when active or highlighted */}
        {pulse && (
          <rect
            x={pos.x - 4} y={pos.y - 4}
            width={meta.w + 8} height={meta.h + 8}
            rx={12} fill="none"
            stroke={isHighlight && !isSelected && !isExpanded ? '#6B5BDB' : meta.color}
            strokeWidth={isHighlight ? 2.5 : 2}
            opacity={isHighlight ? 0.7 : 0.45}
          />
        )}
        <rect
          x={pos.x} y={pos.y}
          width={meta.w} height={meta.h}
          rx={8}
          fill={meta.color}
          stroke={pulse ? '#fff' : 'rgba(255,255,255,0.12)'}
          strokeWidth={pulse ? 1.5 : 1}
          style={{ filter: pulse ? `drop-shadow(0 0 8px ${meta.color}88)` : 'drop-shadow(0 2px 6px rgba(0,0,0,0.5))' }}
        />
        {/* Category badge for MEAT nodes */}
        {meta.isMeat && (
          <rect x={pos.x + 4} y={pos.y + 4} width={16} height={16} rx={3} fill="rgba(255,255,255,0.18)" />
        )}
        {meta.isMeat && (
          <text x={pos.x + 12} y={pos.y + 15} textAnchor="middle" style={{ fontSize: 9, fontWeight: 800, fill: '#fff', fontFamily: 'monospace' }}>
            {meta.cat}
          </text>
        )}
        {/* Labels */}
        <text
          x={pos.x + meta.w / 2} y={pos.y + (meta.isMeat ? 20 : 17)}
          textAnchor="middle"
          style={{ fontSize: meta.isMeat ? 10 : 11, fontWeight: 700, fill: '#fff', fontFamily: 'sans-serif', pointerEvents: 'none' }}
        >
          {meta.label}
        </text>
        <text
          x={pos.x + meta.w / 2} y={pos.y + (meta.isMeat ? 31 : 30)}
          textAnchor="middle"
          style={{ fontSize: 8.5, fill: 'rgba(255,255,255,0.82)', fontFamily: 'sans-serif', pointerEvents: 'none' }}
        >
          {meta.sublabel}
        </text>
        {meta.detail && !meta.isMeat && (
          <text
            x={pos.x + meta.w / 2} y={pos.y + 42}
            textAnchor="middle"
            style={{ fontSize: 7.5, fill: 'rgba(255,255,255,0.58)', fontFamily: 'sans-serif', pointerEvents: 'none' }}
          >
            {meta.detail}
          </text>
        )}
        {/* Expand arrow on DX nodes */}
        {meta.isDx && (
          <text
            x={pos.x + meta.w - 10} y={pos.y + 16}
            textAnchor="middle"
            style={{ fontSize: 9, fill: 'rgba(255,255,255,0.7)', fontFamily: 'sans-serif', pointerEvents: 'none' }}
          >
            {isExpanded ? '▾' : '▸'}
          </text>
        )}
      </g>
    );
  }

  const selMeta = selectedNode ? getNodeMeta(selectedNode) : null;

  return (
    <div className="h-full flex flex-col overflow-hidden bg-gray-950">
      {/* Header */}
      <div className="px-5 py-3 border-b border-gray-800 bg-gray-900 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="font-bold text-sm text-white">Clinical Metadata Graph</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Search encounters or ICD-10/HCC → traverse the graph · Drag nodes to rearrange · Click a{' '}
            <span className="text-brand-red font-semibold">Dx</span> to expand MEAT ·{' '}
            <span className="text-purple-400 font-semibold">MEAT</span> for direct evidence
          </p>
        </div>
        {/* Legend */}
        <div className="flex items-center gap-4 text-xs text-gray-400">
          {[
            { color: '#B91C1C', label: 'Diagnosis' },
            { color: '#5B21B6', label: 'MEAT' },
            { color: '#6B5BDB', label: 'Encounter' },
            { color: '#1D4ED8', label: 'Provider' },
          ].map(l => (
            <span key={l.label} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: l.color }} />
              {l.label}
            </span>
          ))}
        </div>
      </div>

      {/* Body: search sidebar + graph */}
      <div className="flex-1 flex overflow-hidden">
        {/* Search sidebar */}
        <SearchPanel
          onSelectEncounter={handleSelectEncounter}
          onSelectCode={handleSelectCode}
          onTraverseToEncounters={handleTraverseToEncounters}
          selectedEncounterId={selectedEncounterId}
          icdSearchCode={icdSearchCode}
        />

        {/* SVG canvas */}
        <div className="flex-1 overflow-auto relative">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            width="100%"
            height="100%"
            style={{ userSelect: 'none', minHeight: 400, display: 'block' }}
            onPointerMove={onSVGPointerMove}
            onPointerUp={onSVGPointerUp}
            onPointerLeave={onSVGPointerUp}
          >
            <defs>
              <pattern id="dotgrid" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill="#1F2937" />
              </pattern>
              <marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="#4B5563" />
              </marker>
              <marker id="arr-meat" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="#6D28D9" />
              </marker>
              <marker id="arr-hl" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="#6B5BDB" />
              </marker>
            </defs>

            {/* Background */}
            <rect width={VB_W} height={VB_H} fill="#030712" />
            <rect width={VB_W} height={VB_H} fill="url(#dotgrid)" />

            {/* Static edges */}
            {STATIC_EDGES.map((edge, i) => {
              const pts = edgePts(edge.from, edge.to);
              if (!pts) return null;
              const isHl = highlightedNodes.has(edge.from) && highlightedNodes.has(edge.to);
              const mx = (pts.x1 + pts.x2) / 2;
              const my = (pts.y1 + pts.y2) / 2;
              return (
                <g key={i}>
                  <line
                    {...pts}
                    stroke={isHl ? '#6B5BDB' : '#374151'}
                    strokeWidth={isHl ? 2 : 1.5}
                    opacity={isHl ? 1 : 1}
                    markerEnd={isHl ? 'url(#arr-hl)' : 'url(#arr)'}
                  />
                  <text x={mx} y={my - 5} textAnchor="middle" style={{ fontSize: 8, fill: isHl ? '#818CF8' : '#6B7280', fontFamily: 'sans-serif' }}>
                    {edge.label}
                  </text>
                </g>
              );
            })}

            {/* MEAT edges (only when expanded) */}
            {expandedDx && (MEAT_EDGE_MAP[expandedDx] || []).map((edge, i) => {
              const pts = edgePts(edge.from, edge.to);
              if (!pts) return null;
              return (
                <line
                  key={`me-${i}`}
                  {...pts}
                  stroke="#6D28D9" strokeWidth={1} strokeDasharray="3 2"
                  markerEnd="url(#arr-meat)"
                  opacity={0.7}
                />
              );
            })}

            {/* Static nodes */}
            {Object.keys(STATIC_META).map(renderNode)}

            {/* MEAT nodes (expanded) */}
            {expandedDx && (MEAT_NODE_GROUPS[expandedDx] || []).map(renderNode)}
          </svg>

          {/* Evidence panel — MEAT selected */}
          {selMeta?.isMeat && (
            <div className="absolute bottom-0 left-0 right-0 bg-gray-900/97 border-t border-purple-900/60 backdrop-blur-sm p-4">
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <span className="text-xs font-bold text-white bg-purple-700 px-2 py-0.5 rounded font-mono">{selMeta.cat}</span>
                  <span className="text-xs text-purple-300 font-semibold">{selMeta.label}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white mb-1">{selMeta.summary}</p>
                  <div className="bg-gray-800 border border-gray-700 rounded-lg p-2.5">
                    <p className="text-gray-400 font-semibold uppercase tracking-wide mb-1" style={{ fontSize: '9px' }}>Direct from note</p>
                    <p className="text-xs text-green-400 font-mono leading-relaxed">&ldquo;{selMeta.quote}&rdquo;</p>
                  </div>
                </div>
                <button onClick={() => setSelectedNode(null)} className="text-gray-600 hover:text-gray-300 transition-colors shrink-0">
                  <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Static node detail panel */}
          {selectedNode && !selMeta?.isMeat && (() => {
            const meta = getNodeMeta(selectedNode);
            return (
              <div className="absolute bottom-0 left-0 right-0 bg-gray-900/97 border-t border-gray-700 backdrop-blur-sm px-5 py-3 flex items-center gap-3">
                <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: meta?.color }} />
                <div>
                  <p className="text-xs font-bold text-white">{meta?.label} — {meta?.sublabel}</p>
                  {meta?.detail && <p className="text-xs text-gray-400 mt-0.5">{meta.detail}</p>}
                </div>
                <button onClick={() => setSelectedNode(null)} className="ml-auto text-gray-600 hover:text-gray-300">
                  <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                  </svg>
                </button>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
