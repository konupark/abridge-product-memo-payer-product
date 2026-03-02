'use client';

const tabs = [
  { id: 'provider',  label: 'Provider' },
  { id: 'coding',    label: 'Coding & CDI' },
  { id: 'metadata',  label: 'Clinical Metadata Layer' },
  { id: 'payer',     label: 'Payer Portal' },
];

export default function TabNav({ activeTab, onTabChange }) {
  return (
    <div className="flex items-center gap-2 px-6 py-3 bg-white border-b border-gray-200">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-6">
        <div className="w-7 h-7 rounded-full bg-brand-cream flex items-center justify-center">
          <span className="text-brand-red font-black text-sm leading-none" style={{ fontFamily: 'serif' }}>A</span>
        </div>
        <span className="font-bold text-abridge-dark tracking-tight text-base">abridge</span>
        <span className="text-xs text-gray-400 font-medium ml-1">Claims Denial</span>
      </div>

      <div className="flex items-center gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold uppercase tracking-widest transition-all ${
              activeTab === tab.id
                ? 'bg-abridge-indigo text-white shadow-sm'
                : 'text-gray-500 hover:text-abridge-dark hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Case badge */}
      <div className="ml-auto flex items-center gap-3">
        <div className="flex items-center gap-2 bg-abridge-indigo/10 border border-abridge-indigo/30 rounded-full px-3 py-1">
          <span className="w-2 h-2 rounded-full bg-abridge-indigo animate-pulse" />
          <span className="text-xs font-semibold text-abridge-indigo">HCC Capture Demo</span>
        </div>
        <div className="text-xs text-gray-400">
          <span className="font-semibold text-abridge-dark">Maria Rodriguez</span>
          <span className="ml-1 text-gray-400">· 72F · Medicare Adv.</span>
        </div>
      </div>
    </div>
  );
}
