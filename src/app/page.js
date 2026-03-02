'use client';

import { useState } from 'react';
import TabNav from '@/components/TabNav';
import ProviderView from '@/components/provider/ProviderView';
import CodingCDIView from '@/components/coding/CodingCDIView';
import MetadataView from '@/components/payer/PayerPortalView';
import PayerIntelligenceView from '@/components/payer/PayerIntelligenceView';

export default function Home() {
  const [activeTab, setActiveTab] = useState('provider');

  return (
    <div className="flex flex-col h-screen">
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex-1 overflow-hidden">
        {activeTab === 'provider'  && <ProviderView onSignOff={() => setActiveTab('coding')} />}
        {activeTab === 'coding'    && <CodingCDIView />}
        {activeTab === 'metadata'  && <MetadataView />}
        {activeTab === 'payer'     && <PayerIntelligenceView />}
      </div>
    </div>
  );
}
