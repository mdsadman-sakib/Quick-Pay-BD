'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getErrMsg } from '@/components/lib/api';
import LoadingPage from '@/components/shared/LoadingPAge';
import {
  SupportHeader,
  SupportAvailability,
  SupportTabs,
  SupportQuickTopics,
  SupportContactList,
  SupportSafetyNote,
  SupportFaq,
  SupportBottomNav,
} from '@/components/users/support';

type Tab = 'contact' | 'faq';

export default function SupportPage() {
  const router = useRouter();

  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('contact');

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/support/settings');
        setSettings(res.data.data);
      } catch (e) {
        console.error(getErrMsg(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (

        
          <LoadingPage />


    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex justify-center">
      <div className="w-full max-w-md bg-slate-50 min-h-[100dvh] shadow-2xl flex flex-col pb-24">
        <SupportHeader onBack={() => router.push('/')} />
        <SupportAvailability />
        <SupportTabs activeTab={activeTab} onChange={setActiveTab} />

        {/* TAB: CONTACT */}
        {activeTab === 'contact' && (
          <div className="px-4 mt-5 flex-1">
            <SupportQuickTopics onTopicClick={() => setActiveTab('faq')} />
            <SupportContactList settings={settings} />
            <SupportSafetyNote />

            {/* Footer */}
            <div className="mt-6 text-center">
              <p className="text-[10.5px] text-slate-400 font-medium">
                © {new Date().getFullYear()} QuickPayBD · All rights reserved
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Average response time:{' '}
                <b className="text-slate-500">2-5 minutes</b>
              </p>
            </div>
          </div>
        )}

        {/* TAB: FAQ */}
        {activeTab === 'faq' && (
          <div className="px-4 mt-5 flex-1">
            <SupportFaq onContactClick={() => setActiveTab('contact')} />
          </div>
        )}

        <SupportBottomNav
          active="support"
          onNavigate={(href) => router.push(href)}
        />
      </div>
    </div>
  );
}