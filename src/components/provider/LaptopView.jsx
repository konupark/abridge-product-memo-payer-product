'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  historicalConditions, suggestedPrompts, patient, encounter,
  aiNoteText, aiCodeCards, aiOrderCards,
} from '@/data/demoData';

// ── Color config per code ─────────────────────────────────────────────────────
const COLOR = {
  blue: {
    span:   'bg-blue-100 border-b-2 border-blue-400',
    border: '#93C5FD',
    badge:  'bg-blue-50 text-blue-700 border-blue-200',
    dot:    '#3B82F6',
    meat:   'bg-blue-50 border-blue-100',
  },
  teal: {
    span:   'bg-emerald-100 border-b-2 border-emerald-400',
    border: '#6EE7B7',
    badge:  'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot:    '#10B981',
    meat:   'bg-emerald-50 border-emerald-100',
  },
  amber: {
    span:   'bg-amber-100 border-b-2 border-amber-400',
    border: '#FCD34D',
    badge:  'bg-amber-50 text-amber-700 border-amber-200',
    dot:    '#F59E0B',
    meat:   'bg-amber-50 border-amber-100',
  },
};

const MEAT_STYLE = {
  M: 'bg-gray-100 text-gray-600',
  E: 'bg-purple-100 text-purple-700',
  A: 'bg-blue-100 text-blue-700',
  T: 'bg-green-100 text-green-700',
};

// ── Build annotated note paragraphs ──────────────────────────────────────────
function buildAnnotatedNote(text, cards, activeCardId, onSpanClick, activeMeatSpan) {
  // Collect all spans with position
  const hits = [];
  cards.forEach(card => {
    card.noteSpans.forEach(spanText => {
      const lText = text.toLowerCase();
      const lSpan = spanText.toLowerCase();
      let idx = lText.indexOf(lSpan);
      while (idx !== -1) {
        hits.push({ idx, end: idx + spanText.length, raw: text.slice(idx, idx + spanText.length), cardId: card.id, colorKey: card.colorKey });
        idx = lText.indexOf(lSpan, idx + 1);
      }
    });
  });
  hits.sort((a, b) => a.idx - b.idx);

  // De-overlap
  const clean = [];
  let pos = 0;
  for (const h of hits) {
    if (h.idx >= pos) { clean.push(h); pos = h.end; }
  }

  // Build JSX inline
  const lMeat = activeMeatSpan?.toLowerCase();
  const out = [];
  let cur = 0;
  clean.forEach((h, i) => {
    if (h.idx > cur) out.push(<span key={`t${i}`}>{text.slice(cur, h.idx)}</span>);
    const c = COLOR[h.colorKey];
    const isActive  = activeCardId === h.cardId;
    const isMeatHit = lMeat && h.raw.toLowerCase().includes(lMeat);
    out.push(
      <mark
        key={`m${i}`}
        data-span={h.raw.toLowerCase()}
        className={`${c.span} cursor-pointer rounded-sm px-0.5 transition-all ${
          isMeatHit  ? 'ring-2 ring-offset-1 ring-brand-red shadow-sm' :
          isActive   ? 'ring-2 ring-offset-1 ring-abridge-indigo' : ''
        }`}
        onClick={() => onSpanClick(h.cardId)}
        title={`Click to highlight ${h.cardId.toUpperCase()} code`}
      >
        {h.raw}
      </mark>
    );
    cur = h.end;
  });
  if (cur < text.length) out.push(<span key="tend">{text.slice(cur)}</span>);
  return out;
}

// ── Waveform animation bars ───────────────────────────────────────────────────
function WaveBars() {
  return (
    <span className="inline-flex items-end gap-px h-3 ml-1 shrink-0">
      {[4, 8, 6, 10, 5, 9, 4].map((h, i) => (
        <span
          key={i}
          className="inline-block w-1 rounded-sm bg-current"
          style={{
            height: `${h}px`,
            animation: `waveBar 0.7s ease-in-out ${i * 0.1}s infinite alternate`,
          }}
        />
      ))}
    </span>
  );
}

// ── Audio hook (Web Speech API) ───────────────────────────────────────────────
function useAudio() {
  const [playingId, setPlayingId] = useState(null);

  function play(id, text) {
    if (!('speechSynthesis' in window)) return;
    if (playingId === id) {
      window.speechSynthesis.cancel();
      setPlayingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.88;
    u.pitch = 1.0;
    u.onend = () => setPlayingId(null);
    u.onerror = () => setPlayingId(null);
    setPlayingId(id);
    window.speechSynthesis.speak(u);
  }

  function stop() { window.speechSynthesis.cancel(); setPlayingId(null); }

  return { playingId, play, stop };
}

// ── Loading view ──────────────────────────────────────────────────────────────
function LoadingView() {
  const [step, setStep] = useState(0);
  const steps = [
    'Transcribing ambient audio...',
    'Extracting clinical entities...',
    'Generating structured note...',
    'Mapping ICD-10 & HCC codes...',
  ];

  useEffect(() => {
    const id = setInterval(() => setStep(p => Math.min(p + 1, steps.length - 1)), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center bg-white">
      <div className="relative mb-7">
        <div className="absolute inset-0 w-20 h-20 rounded-full bg-brand-red/10 animate-ping" />
        <div className="absolute inset-0 w-20 h-20 rounded-full bg-brand-red/10 animate-ping" style={{ animationDelay: '0.4s' }} />
        <div className="relative w-20 h-20 rounded-full bg-brand-red flex items-center justify-center shadow-xl">
          <span className="text-white font-black text-3xl" style={{ fontFamily: 'Georgia, serif' }}>A</span>
        </div>
      </div>
      <h2 className="font-bold text-abridge-dark text-lg mb-1">Generating AI Note</h2>
      <p className="text-xs text-gray-400 mb-8">Abridge Ambient AI · Processing your visit</p>
      <div className="w-72 space-y-3">
        {steps.map((s, i) => (
          <div key={i} className={`flex items-center gap-3 transition-all duration-500 ${i <= step ? 'opacity-100' : 'opacity-20'}`}>
            <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
              i < step ? 'bg-abridge-teal' : i === step ? 'bg-brand-red animate-pulse' : 'bg-gray-200'
            }`}>
              {i < step && (
                <svg width="10" height="10" viewBox="0 0 20 20" fill="white">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                </svg>
              )}
            </div>
            <p className={`text-sm ${i <= step ? 'text-abridge-dark font-medium' : 'text-gray-400'}`}>{s}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Note view: left = annotated note, right = code cards ─────────────────────
function NoteView({ onSignOff }) {
  const [activeCard, setActiveCard] = useState(null);
  const [cardStates, setCardStates] = useState({}); // { [id]: 'confirmed' | 'rejected' | undefined }
  const [editMode, setEditMode] = useState(false);
  const [noteText, setNoteText] = useState(aiNoteText);
  const [activeMeatSpan, setActiveMeatSpan] = useState(null);
  const cardRefs  = useRef({});
  const noteBodyRef = useRef(null);
  const { playingId, play } = useAudio();

  const confirmedCount = aiCodeCards.filter(c => cardStates[c.id] === 'confirmed').length;
  const allReviewed    = aiCodeCards.every(c => cardStates[c.id] === 'confirmed' || cardStates[c.id] === 'rejected');

  function handleSpanClick(cardId) {
    setActiveCard(prev => prev === cardId ? null : cardId);
    setActiveMeatSpan(null);
    cardRefs.current[cardId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function handleMeatClick(span) {
    if (!span) return;
    setActiveMeatSpan(prev => prev === span ? null : span);
    // Scroll note body to the highlighted mark
    setTimeout(() => {
      const el = noteBodyRef.current?.querySelector(`[data-span="${span.toLowerCase()}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 30);
  }

  function setCardState(id, state) {
    setCardStates(prev => ({ ...prev, [id]: prev[id] === state ? undefined : state }));
  }

  const noteJSX = buildAnnotatedNote(noteText, aiCodeCards, activeCard, handleSpanClick, activeMeatSpan);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Browser chrome */}
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-200 border-b border-gray-300 flex-shrink-0">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 bg-white rounded px-3 py-1 flex items-center gap-2 border border-gray-300">
          <svg width="10" height="10" viewBox="0 0 20 20" fill="#9CA3AF">
            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
          </svg>
          <span className="text-xs text-gray-500 font-mono">abridge.com/note/{patient.mrn}/review</span>
        </div>
        <div className="flex items-center gap-1.5 bg-abridge-teal/10 border border-abridge-teal/30 rounded-full px-2 py-0.5">
          <div className="w-1.5 h-1.5 rounded-full bg-abridge-teal" />
          <span className="text-xs font-semibold text-abridge-teal">AI Note Ready</span>
        </div>
      </div>

      {/* Split content */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left: Note ── */}
        <div className="w-[52%] border-r border-gray-200 flex flex-col bg-white overflow-hidden">

          {/* Sticky note header */}
          <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-3 z-10 flex-shrink-0">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold text-abridge-dark">AI-Generated Clinical Note</p>
                <p className="text-xs text-gray-400 mt-0.5">{patient.name} · {encounter.date} · {encounter.attendingPhysician}</p>
              </div>
              <button
                onClick={() => setEditMode(e => !e)}
                className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                  editMode
                    ? 'bg-abridge-indigo text-white border-abridge-indigo'
                    : 'bg-white text-gray-500 border-gray-200 hover:border-abridge-indigo hover:text-abridge-indigo'
                }`}
              >
                {editMode ? (
                  <>
                    <svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                    Done Editing
                  </>
                ) : (
                  <>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Edit Note
                  </>
                )}
              </button>
            </div>

            {/* Legend (only in view mode) */}
            {!editMode && (
              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                <span className="text-xs text-gray-400">Highlights:</span>
                {aiCodeCards.map(card => (
                  <button
                    key={card.id}
                    onClick={() => setActiveCard(prev => prev === card.id ? null : card.id)}
                    className={`flex items-center gap-1 text-xs rounded-full px-2 py-0.5 border transition-all ${
                      activeCard === card.id ? 'font-bold shadow-sm' : 'opacity-60 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: COLOR[card.colorKey].dot + '18',
                      borderColor: COLOR[card.colorKey].border,
                    }}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLOR[card.colorKey].dot }} />
                    {card.code}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Note body */}
          <div className="flex-1 overflow-y-auto" ref={noteBodyRef}>
            {editMode ? (
              <textarea
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                className="w-full h-full px-5 py-4 text-xs leading-7 text-gray-700 font-mono resize-none focus:outline-none border-none"
                spellCheck={false}
              />
            ) : (
              <div className="px-5 py-4 text-xs leading-7 text-gray-700 whitespace-pre-wrap font-mono">
                {noteJSX}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Code cards + Orders ── */}
        <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">

          {/* Scrollable cards area */}
          <div className="flex-1 overflow-y-auto p-3 space-y-4">

            {/* ICD-10 / HCC cards */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">ICD-10 / HCC Capture</p>
              {aiCodeCards.map(card => {
                const c = COLOR[card.colorKey];
                const isActive   = activeCard === card.id;
                const state      = cardStates[card.id];
                const confirmed  = state === 'confirmed';
                const rejected   = state === 'rejected';

                return (
                  <div
                    key={card.id}
                    ref={el => cardRefs.current[card.id] = el}
                    className={`bg-white rounded-xl border shadow-sm p-3.5 mb-2.5 transition-all ${
                      confirmed ? 'ring-2 ring-green-400 shadow-md' :
                      rejected  ? 'opacity-50 ring-1 ring-red-300' :
                      isActive  ? 'ring-2 ring-abridge-indigo shadow-md' : 'hover:shadow-md'
                    }`}
                    style={{ borderLeft: `3px solid ${confirmed ? '#22C55E' : rejected ? '#EF4444' : c.border}` }}
                  >
                    {/* Header row */}
                    <div
                      className="flex items-center gap-2 mb-2 cursor-pointer"
                      onClick={() => handleSpanClick(card.id)}
                    >
                      <span className="font-mono text-xs font-bold text-white bg-abridge-indigo px-1.5 py-0.5 rounded">ICD-10</span>
                      <span className="font-mono text-xs font-bold text-abridge-dark bg-gray-100 px-1.5 py-0.5 rounded">{card.code}</span>
                      <span className={`text-xs font-semibold flex-1 ${rejected ? 'line-through text-gray-400' : 'text-abridge-dark'}`}>{card.label}</span>
                      {confirmed && (
                        <span className="flex items-center gap-1 text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                          <svg width="10" height="10" viewBox="0 0 20 20" fill="#22c55e"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                          Confirmed
                        </span>
                      )}
                      {rejected && (
                        <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">Rejected</span>
                      )}
                      {!confirmed && !rejected && (
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full border ${c.badge}`}>{card.hccBadge}</span>
                      )}
                    </div>

                    {/* Body — hidden when rejected */}
                    {!rejected && (
                      <>
                        {/* Confidence + RAF */}
                        <div className="flex items-center gap-4 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${card.confidence}%`, backgroundColor: c.dot }} />
                            </div>
                            <span className="text-xs text-gray-500">{card.confidence}% match</span>
                          </div>
                          <span className="text-xs text-gray-400">RAF: <span className="font-bold text-abridge-dark">{card.raf}</span></span>
                        </div>

                        {/* MEAT */}
                        <div className="space-y-1 mb-2.5">
                          {card.meat.map((m, i) => {
                            const isActive = activeMeatSpan === m.span;
                            return (
                              <div
                                key={i}
                                className={`flex items-start gap-1.5 rounded-lg px-1.5 py-1 transition-all ${
                                  m.span ? 'cursor-pointer hover:bg-gray-50' : ''
                                } ${isActive ? 'bg-orange-50 ring-1 ring-brand-red/30' : ''}`}
                                onClick={() => handleMeatClick(m.span)}
                                title={m.span ? 'Click to see in note' : undefined}
                              >
                                <span className={`shrink-0 text-xs font-bold px-1.5 py-0.5 rounded font-mono mt-0.5 ${MEAT_STYLE[m.cat]}`}>{m.cat}</span>
                                <p className="text-xs text-gray-600 leading-tight flex-1">{m.text}</p>
                                {m.span && (
                                  <span className={`shrink-0 text-xs font-semibold mt-0.5 ${isActive ? 'text-brand-red' : 'text-gray-300 hover:text-gray-400'}`}>↗</span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* AI Insight */}
                        <div className="bg-abridge-mint rounded-lg p-2 mb-2.5 flex items-start gap-1.5">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2BB5A0" strokeWidth="2" className="shrink-0 mt-0.5">
                            <path d="M12 3l1.88 5.76a1 1 0 00.95.69H21l-5.12 3.72a1 1 0 00-.36 1.12L17.4 20l-5.12-3.72a1 1 0 00-1.17 0L6 20l1.88-5.71a1 1 0 00-.36-1.12L2 9.45h6.17a1 1 0 00.95-.69L12 3z"/>
                          </svg>
                          <p className="text-xs text-abridge-teal leading-tight">{card.aiInsight}</p>
                        </div>

                        {/* Audio play */}
                        <button
                          onClick={e => { e.stopPropagation(); play(card.id, card.audioQuote); }}
                          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all mb-2.5 ${
                            playingId === card.id
                              ? 'bg-brand-red border-brand-red text-white'
                              : 'bg-white border-gray-200 text-gray-500 hover:border-abridge-indigo hover:text-abridge-indigo'
                          }`}
                        >
                          {playingId === card.id ? (
                            <><WaveBars /><span>Playing audio evidence...</span></>
                          ) : (
                            <><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg><span>Play audio evidence</span></>
                          )}
                        </button>
                      </>
                    )}

                    {/* Confirm / Reject buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCardState(card.id, 'confirmed')}
                        className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg border transition-all ${
                          confirmed
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-green-400 hover:text-green-600'
                        }`}
                      >
                        <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                        {confirmed ? 'Confirmed' : 'Confirm'}
                      </button>
                      <button
                        onClick={() => setCardState(card.id, 'rejected')}
                        className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg border transition-all ${
                          rejected
                            ? 'bg-red-500 border-red-500 text-white'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600'
                        }`}
                      >
                        <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                        {rejected ? 'Rejected' : 'Reject'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Orders */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Orders &amp; Procedures</p>
              {aiOrderCards.map(order => (
                <div
                  key={order.id}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-3.5 mb-2.5"
                  style={{ borderLeft: '3px solid #22C55E' }}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <p className="text-xs font-bold text-abridge-dark flex-1">{order.name}</p>
                    <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                      order.priority === 'Urgent' ? 'bg-red-50 text-brand-red' : 'bg-gray-100 text-gray-500'
                    }`}>{order.priority}</span>
                  </div>
                  <div className="flex gap-1 mb-2 flex-wrap">
                    {order.codes.map(c => (
                      <span key={c} className="text-xs font-mono font-semibold bg-abridge-indigo/10 text-abridge-indigo px-1.5 py-0.5 rounded">{c}</span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mb-2 leading-tight">{order.reason}</p>
                  <div className="flex items-start gap-1.5 bg-green-50 border border-green-100 rounded-lg px-2.5 py-2 mb-2">
                    <svg width="11" height="11" viewBox="0 0 20 20" fill="#22c55e" className="shrink-0 mt-0.5">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                    </svg>
                    <p className="text-xs text-green-700 leading-tight">{order.epicDetail}</p>
                  </div>
                  <button
                    onClick={() => play(order.id, order.audioQuote)}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                      playingId === order.id
                        ? 'bg-brand-red border-brand-red text-white'
                        : 'bg-white border-gray-200 text-gray-500 hover:border-green-400 hover:text-green-700'
                    }`}
                  >
                    {playingId === order.id ? (
                      <><WaveBars /><span>Playing...</span></>
                    ) : (
                      <><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg><span>Play audio evidence</span></>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ── Sticky Sign-off footer ── */}
          <div className="flex-shrink-0 border-t border-gray-200 bg-white px-3 py-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`flex items-center gap-1.5 text-xs font-semibold ${allReviewed ? 'text-green-700' : 'text-gray-400'}`}>
                  {allReviewed ? (
                    <svg width="12" height="12" viewBox="0 0 20 20" fill="#16a34a"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 20 20" fill="#D1D5DB"><circle cx="10" cy="10" r="8" stroke="#D1D5DB" strokeWidth="2" fill="none"/></svg>
                  )}
                  {confirmedCount} of {aiCodeCards.length} diagnoses confirmed
                </div>
              </div>
              {!allReviewed && (
                <p className="text-xs text-gray-400">Review all diagnoses above to sign off</p>
              )}
            </div>
            <button
              onClick={onSignOff}
              disabled={!allReviewed}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                allReviewed
                  ? 'bg-brand-red text-white shadow-md hover:opacity-90 active:scale-95'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
              Sign &amp; Send to Coding &amp; CDI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Pre-visit view (existing laptop UI) ───────────────────────────────────────
function PreVisitView() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-4">
      <div className="w-full" style={{ maxWidth: 780 }}>
        {/* Laptop bezel */}
        <div className="bg-gray-700 rounded-t-xl p-2 shadow-xl">
          <div className="bg-gray-100 rounded-t-md">
            {/* Browser chrome */}
            <div className="flex items-center gap-3 px-3 py-2 bg-gray-200 rounded-t-md">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="flex-1 bg-white rounded px-3 py-1 flex items-center gap-2 border border-gray-300">
                <svg width="12" height="12" viewBox="0 0 20 20" fill="#9CA3AF">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
                </svg>
                <span className="text-xs text-gray-500 font-mono">abridge.com/patient/{patient.mrn}/previsit</span>
              </div>
            </div>

            {/* App UI */}
            <div className="flex bg-white rounded-b-md overflow-hidden" style={{ height: 440 }}>
              {/* Sidebar */}
              <div className="w-44 bg-gray-50 border-r border-gray-200 flex flex-col flex-shrink-0">
                <div className="p-3 border-b border-gray-200">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-brand-cream flex items-center justify-center">
                      <span className="text-brand-red font-black" style={{ fontSize: '10px' }}>A</span>
                    </div>
                    <span className="font-bold text-abridge-dark text-xs">abridge</span>
                  </div>
                </div>
                <div className="p-2 flex-1 overflow-y-auto">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 px-1">Today's Patients</p>
                  {[
                    { name: 'Maria Rodriguez', info: '72F · 9:00 AM', active: true, alert: true },
                    { name: 'Robert Johnson',  info: '72M · 9:30 AM' },
                    { name: 'Angela Kim',      info: '45F · 10:00 AM' },
                    { name: 'Marcus Torres',   info: '63M · 10:30 AM' },
                  ].map((p) => (
                    <div
                      key={p.name}
                      className={`px-2 py-1.5 rounded-md mb-0.5 ${p.active ? 'bg-abridge-indigo/10 border border-abridge-indigo/20' : 'hover:bg-gray-100'}`}
                    >
                      <div className="flex items-center justify-between">
                        <p className={`text-xs font-medium truncate ${p.active ? 'text-abridge-indigo' : 'text-abridge-dark'}`}>{p.name}</p>
                        {p.alert && <span className="w-1.5 h-1.5 rounded-full bg-brand-red shrink-0 ml-1" />}
                      </div>
                      <p className="text-xs text-gray-400">{p.info}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Main content */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h2 className="font-bold text-sm text-abridge-dark">{patient.name}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {patient.age}F · MRN {patient.mrn} · {patient.insurance}
                    </p>
                    <p className="text-xs text-gray-400">{encounter.type} · {encounter.date} · {encounter.attendingPhysician}</p>
                  </div>
                  <span className="text-xs font-semibold bg-red-50 text-brand-red border border-red-200 px-2 py-1 rounded-md shrink-0">HCC Alert</span>
                </div>

                <div className="abridge-banner mb-3">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#CF4520" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
                    <path d="M12 3l1.88 5.76a1 1 0 00.95.69H21l-5.12 3.72a1 1 0 00-.36 1.12L17.4 20l-5.12-3.72a1 1 0 00-1.17 0L6 20l1.88-5.71a1 1 0 00-.36-1.12L2 9.45h6.17a1 1 0 00.95-.69L12 3z"/>
                  </svg>
                  <div>
                    <p className="text-xs font-bold text-abridge-dark">Abridge Pre-Visit Brief</p>
                    <p className="text-xs text-gray-600 mt-0.5">3 chronic conditions not recently documented — HCC risk adjustment requires annual re-evaluation</p>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-3">
                  <div className="bg-gray-50 px-3 py-1.5 border-b border-gray-200 grid grid-cols-4 gap-2">
                    {['Condition', 'Last Addressed', 'HCC', 'Risk'].map(h => (
                      <p key={h} className="text-xs font-semibold text-gray-500 uppercase tracking-wide" style={{ fontSize: '10px' }}>{h}</p>
                    ))}
                  </div>
                  {historicalConditions.map((c) => (
                    <div key={c.code} className="px-3 py-2 border-b border-gray-100 last:border-0 grid grid-cols-4 gap-2 items-center">
                      <div>
                        <p className="text-xs font-semibold text-abridge-dark">{c.name}</p>
                        <p className="text-gray-400 font-mono" style={{ fontSize: '10px' }}>{c.code}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">{c.lastDocumented}</p>
                        <p className="text-gray-400" style={{ fontSize: '10px' }}>{c.lastDate}</p>
                      </div>
                      <span className="text-xs font-semibold text-abridge-indigo bg-abridge-indigo/10 px-1.5 py-0.5 rounded font-mono">{c.hcc}</span>
                      <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full text-center ${
                        c.risk === 'high' ? 'bg-red-50 text-brand-red' : 'bg-yellow-50 text-yellow-700'
                      }`}>{c.risk === 'high' ? 'High' : 'Med'}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-3 mb-3">
                  <p className="text-xs font-bold text-abridge-dark mb-2">Suggested Visit Prompts</p>
                  <div className="space-y-1.5">
                    {suggestedPrompts.map((prompt, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full bg-abridge-indigo/10 flex items-center justify-center shrink-0">
                          <span className="text-abridge-indigo font-bold" style={{ fontSize: '9px' }}>{i + 1}</span>
                        </div>
                        <p className="text-xs text-gray-600">{prompt}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="abridge-btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 1a3 3 0 100 6 3 3 0 000-6zM6 8a2 2 0 00-2 2v1.5a.5.5 0 001 0V10a1 1 0 011-1h8a1 1 0 011 1v1.5a.5.5 0 001 0V10a2 2 0 00-2-2H6zM8 14a2 2 0 00-2 2v4h2v-4h8v4h2v-4a2 2 0 00-2-2H8z"/>
                    </svg>
                    Start Ambient Recording
                  </button>
                  <button className="abridge-btn-secondary text-xs py-1.5 px-3">
                    View Chart History
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Laptop base */}
        <div className="bg-gray-600 h-3 rounded-b-xl shadow-lg relative">
          <div className="absolute left-1/2 -translate-x-1/2 top-0.5 w-16 h-1.5 bg-gray-500 rounded-b-sm" />
        </div>
        <div className="bg-gray-500 h-1 rounded-b-2xl mx-4 shadow" />
      </div>
      <p className="mt-3 text-xs text-gray-400 font-medium">Provider Web Portal — Pre-Visit HCC Brief</p>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function LaptopView({ visitStage, onSignOff }) {
  if (visitStage === 'loading') return <LoadingView />;
  if (visitStage === 'note')    return <NoteView onSignOff={onSignOff} />;
  return <PreVisitView />;
}
