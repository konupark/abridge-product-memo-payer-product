'use client';

import { useState } from 'react';
import { payerValidation, radvComparison, payerId, memberId, encounter, patient } from '@/data/demoData';

const DEFAULT_POLICY = `CMS HCC Risk Adjustment — Annual Documentation Requirements
Medicare Advantage Plan Year 2025

For HCC capture to be valid for risk adjustment:
1. Diagnosis must be evaluated, assessed, or treated during the encounter
2. Supporting clinical evidence must be present (symptoms, exam, labs, or medication management)
3. Conditions must be addressed at least once per calendar year
4. Documentation must satisfy MEAT criteria (Monitor, Evaluate, Assess, Treat)
5. Face-to-face encounter required — telephone visits do not qualify
6. RADV audit: CMS may request medical record to verify each submitted HCC`;

const MOCK_RESPONSE = {
  claimId: 'C-2025-00342',
  memberId: 'MA-503817-BCBS',
  payerId: 'BCBS-MA-001',
  dateOfService: '2025-01-15',
  eligibilityStatus: 'Active',
  planType: 'Medicare Advantage PPO',
  planYear: 2025,
  riskScoreCurrentYear: 1.42,
  hccSubmitted: ['HCC 85', 'HCC 19', 'HCC 136'],
  totalRafWeight: 0.678,
  documentationStatus: 'Sufficient — MEAT criteria satisfied for HCC 85 and HCC 19',
  pendingItems: ['HCC 136 — BMP pending; auto-confirm on lab result filing'],
  priorAuthRequired: false,
  claimRecommendation: 'APPROVE — documentation sufficient for submitted diagnoses',
};

function ResultRow({ item }) {
  const icon = {
    met: <svg width="14" height="14" viewBox="0 0 20 20" fill="#22c55e" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>,
    conditional: <svg width="14" height="14" viewBox="0 0 20 20" fill="#f59e0b" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>,
    fail: <svg width="14" height="14" viewBox="0 0 20 20" fill="#ef4444" className="shrink-0 mt-0.5"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>,
  }[item.result];
  const bg = { met: 'bg-green-50 border-green-100', conditional: 'bg-yellow-50 border-yellow-100', fail: 'bg-red-50 border-red-100' }[item.result];

  return (
    <div
      contentEditable
      suppressContentEditableWarning
      className={`flex items-start gap-2 px-3 py-2 rounded-lg border mb-1.5 focus:outline-none focus:ring-1 focus:ring-abridge-indigo ${bg}`}
    >
      {icon}
      <div>
        <p className="text-xs font-semibold text-abridge-dark">{item.criterion}</p>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{item.detail}</p>
      </div>
    </div>
  );
}

export default function AgentQueryEngine() {
  const [policy, setPolicy] = useState(DEFAULT_POLICY);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showResponse, setShowResponse] = useState(false);
  const [loadingResponse, setLoadingResponse] = useState(false);
  const [activeSection, setActiveSection] = useState('validate');

  function handleRunAnalysis() {
    setAnalyzing(true);
    setShowAnalysis(false);
    setTimeout(() => { setAnalyzing(false); setShowAnalysis(true); }, 1200);
  }

  function handleTestEndpoint() {
    setLoadingResponse(true);
    setShowResponse(false);
    setTimeout(() => { setLoadingResponse(false); setShowResponse(true); }, 900);
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-200 bg-white">
        <h2 className="font-bold text-sm text-abridge-dark">Payer Intelligence Engine</h2>
        <div className="flex gap-1 mt-2">
          {[
            { id: 'validate', label: 'Policy Validator' },
            { id: 'radv', label: 'RADV / HCC Value' },
            { id: 'api', label: 'Eligibility API' },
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

      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">

        {/* ── Policy Validator ── */}
        {activeSection === 'validate' && (
          <>
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
              <label className="block text-xs font-bold text-abridge-dark mb-2 uppercase tracking-wide">
                Paste Payer Guideline / LCD Policy
              </label>
              <textarea
                value={policy}
                onChange={(e) => setPolicy(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-abridge-indigo resize-y font-mono leading-relaxed"
                rows={6}
                placeholder="e.g., CMS HCC risk adjustment documentation requirements..."
              />
              <button
                onClick={handleRunAnalysis}
                disabled={analyzing}
                className="mt-3 abridge-btn-primary text-xs flex items-center gap-2"
              >
                {analyzing ? (
                  <>
                    <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3l1.88 5.76a1 1 0 00.95.69H21l-5.12 3.72a1 1 0 00-.36 1.12L17.4 20l-5.12-3.72a1 1 0 00-1.17 0L6 20l1.88-5.71a1 1 0 00-.36-1.12L2 9.45h6.17a1 1 0 00.95-.69L12 3z"/>
                    </svg>
                    Run Analysis
                  </>
                )}
              </button>
            </div>

            {showAnalysis && (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-3">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#CF4520" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l1.88 5.76a1 1 0 00.95.69H21l-5.12 3.72a1 1 0 00-.36 1.12L17.4 20l-5.12-3.72a1 1 0 00-1.17 0L6 20l1.88-5.71a1 1 0 00-.36-1.12L2 9.45h6.17a1 1 0 00.95-.69L12 3z"/>
                  </svg>
                  <h3 className="text-xs font-bold text-abridge-dark uppercase tracking-wide">Analysis Results</h3>
                  <span className="ml-auto text-xs text-gray-400">{patient.name} · {encounter.date}</span>
                </div>
                {payerValidation.map((item, i) => <ResultRow key={i} item={item} />)}
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2 bg-abridge-mint rounded-lg px-3 py-2">
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="#2BB5A0"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                    <p className="text-xs font-semibold text-abridge-teal">Documentation sufficient — Claim likely approvable</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── RADV / HCC Value ── */}
        {activeSection === 'radv' && (
          <>
            {/* Without system */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <svg width="10" height="10" viewBox="0 0 20 20" fill="#CF4520"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                </span>
                <h3 className="text-xs font-bold text-abridge-dark">Without Abridge — Two Common Risks</h3>
              </div>
              {radvComparison.withoutSystem.map((item, i) => (
                <div key={i} className="bg-red-50 border border-red-200 rounded-lg p-3 mb-2">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-brand-red bg-red-100 px-2 py-0.5 rounded">{i + 1 === 1 ? 'Scenario A' : 'Scenario B'}</span>
                    <p className="text-xs font-semibold text-abridge-dark">{item.scenario}</p>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">→ {item.consequence}</p>
                </div>
              ))}
            </div>

            {/* With system */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                  <svg width="10" height="10" viewBox="0 0 20 20" fill="#22c55e"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                </span>
                <h3 className="text-xs font-bold text-abridge-dark">With Abridge — HCC Capture Results</h3>
              </div>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <div className="grid grid-cols-4 gap-2 bg-gray-50 px-3 py-1.5 border-b border-gray-200">
                  {['HCC', 'Condition', 'RAF Wt.', 'Status'].map(h => (
                    <p key={h} className="text-xs font-semibold text-gray-500 uppercase tracking-wide" style={{ fontSize: '10px' }}>{h}</p>
                  ))}
                </div>
                {radvComparison.withSystem.map((row, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2 px-3 py-2 border-b border-gray-100 last:border-0 items-center">
                    <span className="text-xs font-bold text-abridge-indigo font-mono">{row.hcc}</span>
                    <p className="text-xs font-medium text-abridge-dark">{row.condition}</p>
                    <p className="text-xs font-bold text-abridge-dark">{row.raf}</p>
                    <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                      row.status.startsWith('Captured') ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'
                    }`} style={{ fontSize: '10px' }}>{row.status.startsWith('Captured') ? '✓ Captured' : '⏳ Pending'}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 bg-abridge-mint rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-abridge-teal">Total RAF Captured</p>
                    <p className="text-2xl font-black text-abridge-dark mt-0.5">{radvComparison.totalRafCapture}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Annual Value</p>
                    <p className="text-sm font-bold text-abridge-dark">{radvComparison.estimatedAnnualValue}</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── Eligibility API ── */}
        {activeSection === 'api' && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
            <h3 className="text-xs font-bold text-abridge-dark uppercase tracking-wide mb-3">Test Eligibility Endpoint</h3>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: 'Payer ID',         value: payerId },
                { label: 'Member ID',        value: memberId },
                { label: 'NPI',              value: encounter.npi },
                { label: 'Date of Service',  value: encounter.dos },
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
            <button
              onClick={handleTestEndpoint}
              disabled={loadingResponse}
              className="text-xs font-semibold border border-abridge-dark text-abridge-dark px-4 py-1.5 rounded hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              {loadingResponse ? (
                <>
                  <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Testing...
                </>
              ) : (
                <>
                  <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                  Test Endpoint
                </>
              )}
            </button>

            {showResponse && (
              <div className="mt-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded font-mono">200 OK</span>
                  <span className="text-xs text-gray-400">application/json</span>
                </div>
                <pre
                  contentEditable
                  suppressContentEditableWarning
                  className="text-xs bg-gray-900 text-green-400 rounded-lg p-3 overflow-x-auto font-mono leading-relaxed focus:outline-none focus:ring-1 focus:ring-abridge-indigo max-h-56 overflow-y-auto"
                >
                  {JSON.stringify(MOCK_RESPONSE, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
