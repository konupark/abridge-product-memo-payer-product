'use client';

import { useState } from 'react';
import ClinicalNote from './ClinicalNote';
import CodePanel from './CodePanel';

export default function CodingCDIView() {
  const [activeCode, setActiveCode] = useState(null);

  return (
    <div className="flex h-full">
      {/* Clinical Note — 50% */}
      <div className="w-1/2 border-r border-gray-200 overflow-hidden">
        <ClinicalNote onSpanClick={setActiveCode} activeSpan={activeCode} />
      </div>

      {/* Code Panel — 50% */}
      <div className="w-1/2 overflow-hidden">
        <CodePanel activeCode={activeCode} />
      </div>
    </div>
  );
}
