'use client';

import { useState } from 'react';
import IPhoneFrame from './IPhoneFrame';
import LaptopView from './LaptopView';

export default function ProviderView({ onSignOff }) {
  const [visitStage, setVisitStage] = useState('previsit'); // previsit | loading | note

  function handleVisitComplete() {
    setVisitStage('loading');
    setTimeout(() => setVisitStage('note'), 3800);
  }

  return (
    <div className="flex h-full bg-gray-100">
      {/* iPhone — 42% */}
      <div className="w-[42%] border-r border-gray-200 bg-gradient-to-b from-gray-100 to-gray-200 overflow-hidden">
        <IPhoneFrame visitStage={visitStage} onVisitComplete={handleVisitComplete} />
      </div>

      {/* Laptop — 58% */}
      <div className="flex-1 overflow-hidden bg-gradient-to-b from-gray-50 to-gray-100">
        <LaptopView visitStage={visitStage} onSignOff={onSignOff} />
      </div>
    </div>
  );
}
