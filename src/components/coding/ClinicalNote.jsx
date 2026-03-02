'use client';

import { aiNoteText, aiCodeCards, patient, encounter } from '@/data/demoData';

const COLOR = {
  blue:  { span: 'bg-blue-100 border-b-2 border-blue-400',   dot: '#3B82F6', label: 'CHF (I50.9)',  legend: 'bg-blue-100 border-blue-200'   },
  teal:  { span: 'bg-emerald-100 border-b-2 border-emerald-400', dot: '#10B981', label: 'T2DM (E11.9)', legend: 'bg-emerald-100 border-emerald-200' },
  amber: { span: 'bg-amber-100 border-b-2 border-amber-400',  dot: '#F59E0B', label: 'CKD (N18.3)',  legend: 'bg-amber-100 border-amber-200'  },
};

function buildHighlights(text, activeSpan, onSpanClick) {
  const hits = [];
  aiCodeCards.forEach(card => {
    card.noteSpans.forEach(spanText => {
      const lower = text.toLowerCase();
      const lSpan = spanText.toLowerCase();
      let idx = lower.indexOf(lSpan);
      while (idx !== -1) {
        hits.push({ idx, end: idx + spanText.length, raw: text.slice(idx, idx + spanText.length), code: card.id, colorKey: card.colorKey });
        idx = lower.indexOf(lSpan, idx + 1);
      }
    });
  });
  hits.sort((a, b) => a.idx - b.idx);

  const clean = [];
  let pos = 0;
  for (const h of hits) {
    if (h.idx >= pos) { clean.push(h); pos = h.end; }
  }

  const out = [];
  let cur = 0;
  clean.forEach((h, i) => {
    if (h.idx > cur) out.push(<span key={`t${i}`}>{text.slice(cur, h.idx)}</span>);
    const c = COLOR[h.colorKey];
    const isActive = activeSpan === h.code;
    out.push(
      <mark
        key={`m${i}`}
        className={`${c.span} cursor-pointer rounded-sm px-0.5 transition-all ${isActive ? 'ring-2 ring-offset-1 ring-abridge-indigo' : ''}`}
        onClick={() => onSpanClick(h.code)}
        title={`${h.code} — click to highlight`}
      >
        {h.raw}
      </mark>
    );
    cur = h.end;
  });
  if (cur < text.length) out.push(<span key="tend">{text.slice(cur)}</span>);
  return out;
}

export default function ClinicalNote({ onSpanClick, activeSpan }) {
  const hl = (text) => buildHighlights(text, activeSpan, onSpanClick);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3 border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h2 className="font-bold text-sm text-abridge-dark">AI-Generated Clinical Note</h2>
              <span className="text-xs bg-abridge-teal/10 text-abridge-teal font-semibold px-2 py-0.5 rounded-full border border-abridge-teal/20">Signed &amp; Sent</span>
            </div>
            <p className="text-xs text-gray-400">
              {patient.name} · {patient.age}F · MRN {patient.mrn} · {encounter.date}
            </p>
            <p className="text-xs text-gray-400">{encounter.type} · {encounter.attendingPhysician}</p>
          </div>
          {/* Legend */}
          <div className="flex flex-col gap-1 shrink-0">
            {Object.entries(COLOR).map(([key, c]) => (
              <button
                key={key}
                onClick={() => onSpanClick(aiCodeCards.find(x => x.colorKey === key)?.id)}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-abridge-dark transition-colors"
              >
                <span className={`w-3 h-3 rounded inline-block border ${c.legend}`} />
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Received banner */}
        <div className="mt-2.5 flex items-center gap-2 bg-abridge-mint/60 border border-abridge-teal/20 rounded-lg px-3 py-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2BB5A0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
          </svg>
          <p className="text-xs font-semibold text-abridge-teal">Received from Dr. Priya Patel · Pending HCC Coding Review</p>
        </div>
      </div>

      {/* Note body */}
      <div className="flex-1 overflow-y-auto p-5 bg-white">
        <div className="text-xs leading-7 text-gray-700 whitespace-pre-wrap font-mono">
          {hl(aiNoteText)}
        </div>

        {/* Ambient callout */}
        <div className="mt-5 border border-abridge-teal/30 rounded-lg p-3 bg-abridge-mint/50">
          <div className="flex items-center gap-2 mb-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2BB5A0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 100 6 3 3 0 000-6z"/><path d="M19 10c0 3.866-3.134 7-7 7s-7-3.134-7-7"/><line x1="12" y1="17" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
            <p className="text-xs font-semibold text-abridge-teal">Generated from ambient recording</p>
          </div>
          <p className="text-xs text-gray-600">Highlighted spans are linked to HCC code cards on the right. Click any span or legend item to jump to its evidence.</p>
        </div>
      </div>
    </div>
  );
}
