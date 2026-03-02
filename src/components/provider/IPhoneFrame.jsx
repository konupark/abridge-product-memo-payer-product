'use client';

import { useState, useEffect } from 'react';
import { historicalConditions, gapItems, suggestedPrompts, aiCodeCards } from '@/data/demoData';

const PATIENTS = [
  { initials: 'MR', name: 'Maria Rodriguez', info: '72F · MRN 503817', condition: 'HCC Review', riskColor: 'text-brand-red bg-red-50', highlight: true },
  { initials: 'RJ', name: 'Robert Johnson',  info: '72M · MRN 391044', condition: 'Post-op Hip',  riskColor: 'text-yellow-700 bg-yellow-50' },
  { initials: 'AK', name: 'Angela Kim',      info: '45F · MRN 620817', condition: 'Pneumonia',    riskColor: 'text-green-700 bg-green-50' },
  { initials: 'MT', name: 'Marcus Torres',   info: '63M · MRN 503229', condition: 'COPD',         riskColor: 'text-yellow-700 bg-yellow-50' },
];

const WAVE_PATH_SMALL =
  'M0 30 C47 10,81 10,128 30 C175 50,209 50,256 30 ' +
  'C303 10,337 10,384 30 C431 50,465 50,512 30';

function formatTime(s) {
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toString().padStart(2, '0')}`;
}

function StatusBar({ light }) {
  const fg = light ? 'white' : '#1A1A2E';
  return (
    <div className="flex items-center justify-between px-5 pt-3 pb-1 flex-shrink-0">
      <span className="text-xs font-semibold" style={{ color: fg }}>9:41</span>
      <div className="flex items-center gap-1">
        <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
          <rect x="0"    y="6" width="2.5" height="4"  rx="0.5" fill={fg}/>
          <rect x="3.5"  y="4" width="2.5" height="6"  rx="0.5" fill={fg}/>
          <rect x="7"    y="2" width="2.5" height="8"  rx="0.5" fill={fg}/>
          <rect x="10.5" y="0" width="2.5" height="10" rx="0.5" fill={fg}/>
          <rect x="14"   y="0" width="2"   height="10" rx="0.5" fill={fg} opacity="0.3"/>
        </svg>
        <div className="flex items-center gap-0.5">
          <div className="w-6 h-3 rounded-sm relative" style={{ border: `1px solid ${fg}` }}>
            <div className="absolute inset-0.5 rounded-sm" style={{ width: '80%', background: fg }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function BottomNav() {
  return (
    <>
      <div className="bg-white border-t border-gray-100 px-4 py-2 flex items-center justify-around flex-shrink-0">
        {[
          { icon: 'M10 3H3v7h7V3zM17 3h-5v3h5V3zM17 8h-5v2h5V8zM10 12H3v5h7v-5zM17 12h-5v5h5v-5z', label: 'Home' },
          { icon: 'M17 20H5a2 2 0 01-2-2V8l4-5h10a2 2 0 012 2v13a2 2 0 01-2 2z', label: 'Patients', active: true },
          { icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-5-5.917V4a1 1 0 10-2 0v1.083A6 6 0 006 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9', label: 'Alerts', badge: 1 },
          { icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z', label: 'Settings' },
        ].map(({ icon, label, active, badge }) => (
          <button key={label} className="flex flex-col items-center gap-0.5 relative">
            <div className="relative">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={active ? '#6B5BDB' : '#9CA3AF'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={icon} />
              </svg>
              {badge && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-brand-red text-white font-bold rounded-full flex items-center justify-center leading-none" style={{ fontSize: '8px' }}>{badge}</span>
              )}
            </div>
            <span className={`${active ? 'text-abridge-indigo font-semibold' : 'text-gray-400'}`} style={{ fontSize: '9px' }}>{label}</span>
          </button>
        ))}
      </div>
      <div className="flex justify-center pb-2 pt-1 bg-white">
        <div className="w-24 h-1 bg-gray-300 rounded-full" />
      </div>
    </>
  );
}

// ── Patient List ───────────────────────────────────────────────────────────────
function ListScreen({ onSelect }) {
  return (
    <div className="flex flex-col h-full bg-gray-50">
      <StatusBar light={false} />
      <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-brand-cream flex items-center justify-center">
            <span className="text-brand-red font-black text-xs">A</span>
          </div>
          <span className="font-bold text-abridge-dark text-sm">abridge</span>
        </div>
        <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="7" r="3" stroke="#6B7280" strokeWidth="1.5"/>
            <path d="M4 17C4 14.2 6.7 12 10 12C13.3 12 16 14.2 16 17" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-2">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">My Patients</p>
          <span className="text-xs font-semibold text-brand-red bg-brand-cream px-2 py-0.5 rounded-full">{PATIENTS.length}</span>
        </div>
        <div className="flex flex-col gap-2">
          {PATIENTS.map((p) => (
            <button
              key={p.name}
              onClick={() => onSelect(p)}
              className={`w-full text-left rounded-xl p-3 border shadow-sm active:scale-95 transition-transform ${
                p.highlight ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  p.highlight ? 'bg-brand-red text-white' : 'bg-abridge-mint text-abridge-teal'
                }`}>
                  {p.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-xs text-abridge-dark">{p.name}</p>
                  <p className="text-xs text-gray-400">{p.info}</p>
                </div>
                <span className={`text-xs font-semibold rounded-full px-2 py-0.5 ${p.riskColor}`}>
                  {p.condition}
                </span>
              </div>
              {p.highlight && (
                <div className="mt-2 pt-2 border-t border-red-200 flex items-center gap-1.5">
                  <svg width="10" height="10" viewBox="0 0 20 20" fill="#CF4520">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                  </svg>
                  <span className="text-xs text-brand-red font-medium">3 conditions need re-evaluation</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

// ── HCC popup overlay (shown before recording starts) ─────────────────────────
function HccPopup({ onClose }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-4 z-20">
      <div className="absolute inset-0 bg-black/25" onClick={onClose} />
      <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl" style={{ background: 'rgba(238, 242, 255, 0.97)' }}>
        <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-indigo-100">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-abridge-indigo/20 flex items-center justify-center">
              <svg width="9" height="9" viewBox="0 0 20 20" fill="#6B5BDB">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
              </svg>
            </div>
            <p className="text-xs font-bold text-abridge-indigo">HCC Reminder</p>
          </div>
          <button onClick={onClose} className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-abridge-indigo hover:bg-indigo-200 transition-colors">
            <svg width="8" height="8" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
            </svg>
          </button>
        </div>
        <div className="px-4 py-3 space-y-2.5">
          {historicalConditions.map((c) => (
            <div key={c.code} className="flex items-start gap-2.5">
              <span className={`shrink-0 mt-0.5 text-xs font-bold px-1.5 py-0.5 rounded font-mono ${
                c.risk === 'high' ? 'bg-red-100 text-brand-red' : 'bg-yellow-100 text-yellow-700'
              }`}>{c.hcc}</span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-abridge-dark leading-tight">{c.name}</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-tight">{c.riskNote}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="px-4 pb-3">
          <p className="text-xs text-indigo-400 italic">Dismisses automatically when recording starts</p>
        </div>
      </div>
    </div>
  );
}

// ── Gap capture popup (shown when pause is tapped) ────────────────────────────
function GapPopup({ hasSeenGaps, onTalkToPatient, onFinish }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-end z-20">
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative bg-white rounded-t-3xl shadow-2xl px-4 pt-2 pb-4">
        {/* Drag handle */}
        <div className="flex justify-center mb-3">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="#D97706">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
          </div>
          <div>
            <p className="text-xs font-bold text-abridge-dark">
              {hasSeenGaps ? 'Ready to complete' : 'Documentation gaps detected'}
            </p>
            <p className="text-xs text-gray-400">
              {hasSeenGaps ? 'Additional context captured' : 'Abridge identified missing elements'}
            </p>
          </div>
        </div>

        {!hasSeenGaps && (
          <div className="space-y-2 mb-3">
            {gapItems.map((gap, i) => (
              <div key={i} className="bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                <p className="text-xs font-semibold text-abridge-dark mb-1">
                  <span className="text-brand-red">{gap.diagnosis}</span> — missing elements:
                </p>
                {gap.missingElements.slice(0, 2).map((el, j) => (
                  <div key={j} className="flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-amber-500 shrink-0" />
                    <p className="text-xs text-gray-600">{el}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {hasSeenGaps && (
          <div className="bg-abridge-mint rounded-xl p-2.5 mb-3 flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 20 20" fill="#2BB5A0">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
            <p className="text-xs font-semibold text-abridge-teal">Symptom duration &amp; severity captured</p>
          </div>
        )}

        <div className="space-y-2">
          {!hasSeenGaps && (
            <button
              onClick={onTalkToPatient}
              className="w-full bg-abridge-indigo text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1a3 3 0 100 6 3 3 0 000-6zm-7 9a2 2 0 012-2h10a2 2 0 012 2v1.5a.5.5 0 01-1 0V10a1 1 0 00-1-1H8a1 1 0 00-1 1v1.5a.5.5 0 01-1 0V10zM8 14v8h8v-8H8z"/>
              </svg>
              Talk to Patient
            </button>
          )}
          <button
            onClick={onFinish}
            className="w-full bg-abridge-dark text-white text-xs font-bold py-3 rounded-xl"
          >
            Complete Visit — Generate Note
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Recording screen (orange) with gap popup overlay ──────────────────────────
function RecordingScreen({ patient, isRecording, elapsed, showHccPopup, showGapPopup, hasSeenGaps, onCloseHcc, onBack, onStop, onTalkToPatient, onFinish }) {
  return (
    <div className="flex flex-col h-full relative overflow-hidden" style={{ background: '#CF4520' }}>
      <StatusBar light={true} />

      <div className="px-4 py-2 flex items-center justify-between flex-shrink-0">
        <button onClick={onBack} className="flex items-center gap-1 text-white/70">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span className="text-xs">Patients</span>
        </button>
        {isRecording ? (
          <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-2.5 py-1">
            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span className="text-white text-xs font-semibold tracking-widest uppercase">Rec</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 bg-white/10 rounded-full px-2.5 py-1">
            <span className="text-white/50 text-xs font-semibold tracking-widest uppercase">Paused</span>
          </div>
        )}
      </div>

      {isRecording && (
        <div className="flex justify-center flex-shrink-0 mb-1">
          <div className="bg-white rounded-full px-4 py-1.5 flex items-center gap-2 shadow-lg">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-red animate-pulse" />
            <span className="text-brand-red font-bold text-sm tabular-nums tracking-wide">{formatTime(elapsed)}</span>
          </div>
        </div>
      )}

      {/* Center area */}
      <div className="flex-1 relative overflow-hidden">
        {!isRecording && !showGapPopup && (
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-white/50 text-xs font-medium mb-6 tracking-wide">{patient?.name}</p>
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-3" style={{ background: 'rgba(255,255,255,0.12)' }}>
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
                <span className="text-white font-black text-3xl leading-none" style={{ fontFamily: 'Georgia, serif' }}>A</span>
              </div>
            </div>
            <span className="text-white/80 text-sm font-bold tracking-tight">abridge</span>
          </div>
        )}

        {!isRecording && showHccPopup && <HccPopup onClose={onCloseHcc} />}

        {isRecording && (
          <div className="absolute bottom-0 left-0 right-0 pointer-events-none overflow-hidden" style={{ height: 60 }}>
            <svg width="512" height="60" viewBox="0 0 512 60" style={{ animation: 'waveFlow 3.2s linear infinite', display: 'block' }}>
              <path d={WAVE_PATH_SMALL} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="10" strokeLinecap="round"/>
            </svg>
          </div>
        )}

        {showGapPopup && (
          <GapPopup
            hasSeenGaps={hasSeenGaps}
            onTalkToPatient={onTalkToPatient}
            onFinish={onFinish}
          />
        )}
      </div>

      <div className="flex flex-col items-center gap-2.5 pb-5 flex-shrink-0">
        <button
          onClick={onStop}
          className="w-14 h-14 rounded-full flex items-center justify-center transition-all"
          style={{ border: '2px solid rgba(255,255,255,0.5)', background: isRecording ? 'rgba(255,255,255,0.15)' : 'transparent' }}
        >
          <div className="w-5 h-5 bg-white rounded-sm" />
        </button>
        <span className="text-white/40 text-xs uppercase tracking-widest font-medium">Ambient Mode</span>
      </div>

      <div className="flex justify-center pb-2 bg-transparent flex-shrink-0">
        <div className="w-24 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.3)' }} />
      </div>
    </div>
  );
}

// ── Loading screen (generating note) ─────────────────────────────────────────
function GeneratingScreen() {
  const [step, setStep] = useState(0);
  const steps = ['Transcribing audio...', 'Extracting clinical entities...', 'Generating SOAP note...', 'Mapping HCC codes...'];

  useEffect(() => {
    const id = setInterval(() => setStep(p => Math.min(p + 1, steps.length - 1)), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col h-full items-center justify-center" style={{ background: '#CF4520' }}>
      {/* Pulsing logo */}
      <div className="relative mb-6">
        <div className="absolute inset-0 w-16 h-16 rounded-full bg-white/20 animate-ping" />
        <div className="relative w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
          <span className="text-white font-black text-3xl" style={{ fontFamily: 'Georgia, serif' }}>A</span>
        </div>
      </div>
      <p className="text-white font-bold text-sm mb-1">Generating AI Note</p>
      <p className="text-white/60 text-xs mb-6">Abridge Ambient AI</p>
      <div className="space-y-2 w-44">
        {steps.map((s, i) => (
          <div key={i} className={`flex items-center gap-2 transition-all ${i <= step ? 'opacity-100' : 'opacity-25'}`}>
            <div className={`w-3 h-3 rounded-full shrink-0 flex items-center justify-center ${
              i < step ? 'bg-white' : i === step ? 'bg-white/60 animate-pulse' : 'bg-white/20'
            }`}>
              {i < step && <svg width="6" height="6" viewBox="0 0 20 20" fill="#CF4520"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>}
            </div>
            <p className={`text-xs ${i <= step ? 'text-white' : 'text-white/30'}`}>{s}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Post-note summary screen ──────────────────────────────────────────────────
function NoteCompleteScreen({ onBack }) {
  return (
    <div className="flex flex-col h-full bg-gray-50">
      <StatusBar light={false} />
      <div className="bg-white px-4 py-2.5 flex items-center gap-2 border-b border-gray-100 flex-shrink-0">
        <div className="w-6 h-6 rounded-full bg-abridge-teal flex items-center justify-center shrink-0">
          <svg width="10" height="10" viewBox="0 0 20 20" fill="white">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
          </svg>
        </div>
        <div>
          <p className="text-xs font-bold text-abridge-dark">Note Generated</p>
          <p className="text-xs text-gray-400">Maria Rodriguez · 01/15/2025</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-2 space-y-3">
        <div className="bg-abridge-mint rounded-xl p-3">
          <p className="text-xs font-bold text-abridge-teal mb-1">AI Note sent to laptop</p>
          <p className="text-xs text-gray-600">Review your note and captured codes on the provider portal.</p>
        </div>

        {/* HCC capture summary */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="bg-gray-50 px-3 py-2 border-b border-gray-100">
            <p className="text-xs font-bold text-abridge-dark">HCC Capture Summary</p>
          </div>
          {aiCodeCards.map(card => (
            <div key={card.id} className="px-3 py-2.5 border-b border-gray-50 last:border-0 flex items-center gap-2">
              <span className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded ${
                card.colorKey === 'blue' ? 'bg-blue-50 text-blue-700' :
                card.colorKey === 'teal' ? 'bg-emerald-50 text-emerald-700' :
                'bg-amber-50 text-amber-700'
              }`}>{card.code}</span>
              <p className="text-xs text-abridge-dark flex-1 font-medium">{card.label}</p>
              <span className="text-xs font-bold text-abridge-indigo">{card.hccBadge}</span>
            </div>
          ))}
        </div>

        {/* RAF total */}
        <div className="bg-abridge-indigo/10 border border-abridge-indigo/20 rounded-xl p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-abridge-indigo font-semibold">Total RAF Weight</p>
              <p className="text-2xl font-black text-abridge-dark">0.678</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Annual Value</p>
              <p className="text-xs font-bold text-abridge-dark">$2,034 PMPM</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-3 pb-3 flex-shrink-0">
        <button onClick={onBack} className="w-full bg-abridge-dark text-white text-xs font-bold py-3 rounded-xl">
          Back to Patients
        </button>
      </div>
      <div className="flex justify-center pb-2 bg-white">
        <div className="w-24 h-1 bg-gray-300 rounded-full" />
      </div>
    </div>
  );
}

// ── Root component ────────────────────────────────────────────────────────────
export default function IPhoneFrame({ visitStage, onVisitComplete }) {
  const [screen, setScreen] = useState('list');         // list | recording
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showHccPopup, setShowHccPopup] = useState(false);
  const [showGapPopup, setShowGapPopup] = useState(false);
  const [hasSeenGaps, setHasSeenGaps] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isRecording) { setElapsed(0); return; }
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  function handleSelectPatient(p) {
    setSelectedPatient(p);
    setIsRecording(false);
    setElapsed(0);
    setHasSeenGaps(false);
    setShowHccPopup(true);
    setShowGapPopup(false);
    setScreen('recording');
  }

  function handleStartRecording() {
    setShowHccPopup(false);
    setIsRecording(true);
  }

  // Tapping the stop button
  function handleStop() {
    if (!isRecording) return;
    setIsRecording(false);
    setShowGapPopup(true);
  }

  // "Talk to Patient" — resume recording, mark gaps seen
  function handleTalkToPatient() {
    setShowGapPopup(false);
    setHasSeenGaps(true);
    setIsRecording(true);
  }

  // "Complete Visit" from gap popup
  function handleFinish() {
    setShowGapPopup(false);
    onVisitComplete();
  }

  function handleBack() {
    setScreen('list');
    setSelectedPatient(null);
    setIsRecording(false);
    setShowHccPopup(false);
    setShowGapPopup(false);
    setHasSeenGaps(false);
  }

  // Determine what the phone shows
  let phoneContent;
  if (visitStage === 'loading') {
    phoneContent = <GeneratingScreen />;
  } else if (visitStage === 'note') {
    phoneContent = <NoteCompleteScreen onBack={handleBack} />;
  } else if (screen === 'list') {
    phoneContent = <ListScreen onSelect={handleSelectPatient} />;
  } else {
    phoneContent = (
      <RecordingScreen
        patient={selectedPatient}
        isRecording={isRecording}
        elapsed={elapsed}
        showHccPopup={showHccPopup}
        showGapPopup={showGapPopup}
        hasSeenGaps={hasSeenGaps}
        onCloseHcc={() => setShowHccPopup(false)}
        onBack={handleBack}
        onStop={handleStop}
        onTalkToPatient={handleTalkToPatient}
        onFinish={handleFinish}
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full py-3">
      <div
        className="relative bg-black rounded-[44px] shadow-2xl flex-shrink-0"
        style={{ width: 318, height: 638, padding: '13px' }}
      >
        {/* Dynamic Island */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-10" />

        <div className="h-full rounded-[36px] overflow-hidden">
          {phoneContent}
        </div>

        {/* Side buttons */}
        <div className="absolute top-20 w-1 h-8 bg-gray-700 rounded-l-sm" style={{ left: '-2px' }} />
        <div className="absolute top-32 w-1 h-8 bg-gray-700 rounded-l-sm" style={{ left: '-2px' }} />
        <div className="absolute top-24 w-1 h-12 bg-gray-700 rounded-r-sm" style={{ right: '-2px' }} />
      </div>

      {/* External play button (visible only when on recording screen, not yet recording) */}
      <div className="mt-4 flex flex-col items-center gap-2" style={{ minHeight: 56 }}>
        {screen === 'recording' && !isRecording && visitStage === 'previsit' && (
          <button
            onClick={handleStartRecording}
            className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center transition-transform active:scale-95"
            title="Start recording"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#CF4520">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
        )}
        <p className="text-xs text-gray-400 font-medium">Provider Mobile App</p>
      </div>
    </div>
  );
}
