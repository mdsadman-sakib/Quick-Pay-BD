'use client';
import { useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api, getErrMsg } from '@/components/lib/api';
import {
  ChevronRight, ShieldCheck, Clock, ArrowLeft, MessageCircle,
  Headphones, Mail, Phone, Wallet, User, Search, HelpCircle,
  BookOpen, AlertCircle, Send, Lock, Sparkles, Gift,
  TrendingUp, CreditCard, Receipt, Smartphone, RefreshCw,
} from 'lucide-react';
import LoadingPage from '@/components/shared/LoadingPAge';

const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';

// ═══════════════════════════════════════════════════════
// ICONS
// ═══════════════════════════════════════════════════════
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
    <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
);

type ContactMethod = {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  icon: ReactNode;
  bg: string;
  color: string;
  gradient: string;
};

type FAQItem = {
  q: string;
  a: string;
};

// ═══════════════════════════════════════════════════════
// FAQ DATA
// ═══════════════════════════════════════════════════════
const FAQS: FAQItem[] = [
  {
    q: 'How do I add money to my wallet?',
    a: 'Go to Home → Add Money → Select your method (bKash/Nagad/Rocket) → Send money to the admin number → Fill in the form with your TrxID → Submit. Money will be credited within 5-15 minutes after .',
  },
  {
    q: 'Why is my transaction pending?',
    a: 'All transactions require  for security. This usually takes 5-15 minutes during business hours. If it takes longer, please contact support.',
  },
  {
    q: 'What is the minimum add money amount?',
    a: 'The minimum add money amount is ৳5,000. Any amount below this will be rejected by the system.',
  },
  {
    q: 'Can I send money to my own number?',
    a: 'No, you cannot send money to your own registered number. This is a security measure to prevent fraud.',
  },
  {
    q: 'How do I change my PIN?',
    a: 'Go to Home → Settings → Change PIN → Enter your current PIN → Set new PIN. You can change it anytime.',
  },
  {
    q: 'My transaction failed. Will I get a refund?',
    a: 'Yes, if your transaction fails or is rejected, the amount is automatically refunded to your wallet within 24 hours.',
  },
  {
    q: 'What are your support hours?',
    a: 'Our support team is available 24/7. Response time is typically within 5 minutes for WhatsApp and Telegram, and within 1 hour for email.',
  },
  {
    q: 'Is my money safe?',
    a: 'Yes, we use 256-bit SSL encryption and PCI DSS compliance. We never ask for your PIN, OTP, or password. Never share these with anyone.',
  },
];

// ═══════════════════════════════════════════════════════
// QUICK HELP TOPICS
// ═══════════════════════════════════════════════════════
const QUICK_TOPICS = [
  { icon: CreditCard, label: 'Add Money', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { icon: Send, label: 'Send Money', color: 'text-rose-600', bg: 'bg-rose-50' },
  { icon: Smartphone, label: 'Recharge', color: 'text-blue-600', bg: 'bg-blue-50' },
  { icon: Receipt, label: 'Pay Bill', color: 'text-teal-600', bg: 'bg-teal-50' },
  { icon: TrendingUp, label: 'Cashback', color: 'text-amber-600', bg: 'bg-amber-50' },
  { icon: Lock, label: 'Security', color: 'text-indigo-600', bg: 'bg-indigo-50' },
];

export default function SupportPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'contact' | 'faq'>('contact');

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
      <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-[3px] border-pink-200 border-t-pink-600 rounded-full animate-spin mx-auto mb-3" />
          <LoadingPage />
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════
  // CONTACT METHODS (number hidden)
  // ═══════════════════════════════════════════════════════
  const CONTACTS: ContactMethod[] = [
    settings?.whatsapp && {
      id: 'whatsapp',
      label: 'WhatsApp',
      subtitle: 'Chat with our support team instantly',
      href: `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`,
      icon: <WhatsAppIcon />,
      bg: 'bg-emerald-50',
      color: 'text-emerald-600',
      gradient: 'from-emerald-500 to-teal-600',
    },
    settings?.phone && {
      id: 'phone',
      label: 'Phone Call',
      subtitle: 'Talk to our team directly',
      href: `tel:${settings.phone}`,
      icon: <Phone className="w-6 h-6" />,
      bg: 'bg-blue-50',
      color: 'text-blue-600',
      gradient: 'from-blue-500 to-indigo-600',
    },
    settings?.email && {
      id: 'email',
      label: 'Email Support',
      subtitle: 'Send us a detailed message',
      href: `mailto:${settings.email}`,
      icon: <Mail className="w-6 h-6" />,
      bg: 'bg-pink-50',
      color: 'text-pink-600',
      gradient: 'from-pink-500 to-rose-600',
    },
    settings?.telegram && {
      id: 'telegram',
      label: 'Telegram',
      subtitle: 'Message us on Telegram',
      href: `https://t.me/${settings.telegram.replace('@', '')}`,
      icon: <TelegramIcon />,
      bg: 'bg-sky-50',
      color: 'text-sky-600',
      gradient: 'from-sky-500 to-blue-600',
    },
  ].filter(Boolean) as ContactMethod[];

  // ═══════════════════════════════════════════════════════
  // FILTER FAQs BY SEARCH
  // ═══════════════════════════════════════════════════════
  const filteredFaqs = FAQS.filter(
    (faq) =>
      faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex justify-center">
      <div className="w-full max-w-md bg-slate-50 min-h-[100dvh] shadow-2xl flex flex-col pb-24">

        {/* ═══════ HEADER ═══════ */}
        <div
          className="relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}
        >
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-yellow-300/10 blur-3xl" />

          <div className="relative px-4 pt-4 pb-24">
            {/* Top bar */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => router.push('/')}
                className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform"
              >
                <ArrowLeft className="w-5 h-5 text-white" strokeWidth={2.4} />
              </button>
              <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <Headphones className="w-3.5 h-3.5 text-white" />
                <span className="text-[11px] font-bold text-white">Help Center</span>
              </div>
              <div className="w-10" />
            </div>

            {/* Hero text */}
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white/15 backdrop-blur-md ring-1 ring-white/25 flex items-center justify-center mb-3">
                <MessageCircle className="w-8 h-8 text-yellow-300" strokeWidth={2.2} />
              </div>
              <h1 className="text-[22px] font-black text-white leading-tight">How can we help?</h1>
              <p className="text-[12px] text-white/80 mt-1">We're here for you 24/7</p>
            </div>
          </div>
        </div>

        {/* ═══════ AVAILABILITY BADGE (overlapping) ═══════ */}
        <div className="px-4 -mt-10 relative z-10">
          <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white shadow-lg border border-slate-100 w-fit mx-auto">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-[11.5px] font-bold text-slate-700">
              Available Now · Avg reply: 2 min
            </span>
          </div>
        </div>

        {/* ═══════ TABS ═══════ */}
        <div className="px-4 mt-5">
          <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100">
            <button
              onClick={() => setActiveTab('contact')}
              className={`flex-1 h-10 rounded-lg text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'contact'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              Contact Us
            </button>
            <button
              onClick={() => setActiveTab('faq')}
              className={`flex-1 h-10 rounded-lg text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'faq'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              FAQ
            </button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* TAB: CONTACT                                           */}
        {/* ═══════════════════════════════════════════════════════ */}
        {activeTab === 'contact' && (
          <div className="px-4 mt-5 flex-1">
            {/* Quick topics */}
            <div className="mb-5">
              <h2 className="text-[13px] font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Quick Help Topics
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic.label}
                    onClick={() => setActiveTab('faq')}
                    className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm hover:shadow-md active:scale-95 transition-all flex flex-col items-center gap-1.5"
                  >
                    <div className={`w-9 h-9 rounded-lg ${topic.bg} flex items-center justify-center`}>
                      <topic.icon className={`w-4 h-4 ${topic.color}`} strokeWidth={2.4} />
                    </div>
                    <span className="text-[10.5px] font-bold text-slate-700 text-center leading-tight">
                      {topic.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Contact methods */}
            <div>
              <h2 className="text-[13px] font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5 text-pink-500" />
                Contact Support
              </h2>

              {CONTACTS.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
                  <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-[13px] font-bold text-slate-700">No contact methods</p>
                  <p className="text-[11px] text-slate-500 mt-1">Please try again later</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {CONTACTS.map((contact) => (
                    <a
                      key={contact.id}
                      href={contact.href}
                      target={contact.href.startsWith('http') ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-slate-100 active:scale-[0.99] transition-transform group"
                    >
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${contact.gradient}`} />
                      <div className="flex items-center gap-3 pl-4 pr-3 py-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${contact.gradient} flex items-center justify-center flex-shrink-0 shadow-md text-white`}>
                          {contact.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-black text-slate-900 leading-tight">
                            {contact.label}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                            {contact.subtitle}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                              Online
                            </span>
                          </div>
                        </div>
                        <div className={`w-9 h-9 rounded-full ${contact.bg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                          <ChevronRight className={`w-4 h-4 ${contact.color}`} strokeWidth={2.6} />
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Safety info */}
            <div className="mt-5 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/70 p-4">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-4 h-4 text-blue-700" strokeWidth={2.4} />
                </div>
                <div>
                  <p className="text-[12.5px] font-bold text-blue-900">Your safety first</p>
                  <p className="text-[11px] text-blue-700/80 mt-0.5 leading-relaxed">
                    We <b>never</b> ask for your PIN, OTP, or password. Stay protected from fraud.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer note */}
            <div className="mt-6 text-center">
              <p className="text-[10.5px] text-slate-400 font-medium">
                © {new Date().getFullYear()} QuickPayBD · All rights reserved
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Average response time: <b className="text-slate-500">2-5 minutes</b>
              </p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════ */}
        {/* TAB: FAQ                                               */}
        {/* ═══════════════════════════════════════════════════════ */}
        {activeTab === 'faq' && (
          <div className="px-4 mt-5 flex-1">
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search for answers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border-2 border-slate-200 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 transition-all"
              />
            </div>

            {/* FAQ list */}
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-[13px] font-bold text-slate-700">No results found</p>
                <p className="text-[11px] text-slate-500 mt-1">Try different keywords</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredFaqs.map((faq, i) => {
                  const isOpen = openFaq === i;
                  return (
                    <div
                      key={i}
                      className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
                    >
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                        className="w-full flex items-center gap-2.5 p-3.5 text-left active:bg-slate-50 transition-colors"
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isOpen ? 'bg-pink-100' : 'bg-slate-100'
                          }`}
                        >
                          <HelpCircle
                            className={`w-4 h-4 ${
                              isOpen ? 'text-pink-600' : 'text-slate-500'
                            }`}
                            strokeWidth={2.4}
                          />
                        </div>
                        <span className="flex-1 text-[12.5px] font-bold text-slate-900 leading-snug">
                          {faq.q}
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${
                            isOpen ? 'rotate-90' : ''
                          }`}
                          strokeWidth={2.4}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-3.5 pb-3.5 pt-0">
                          <div className="ml-9 p-3 rounded-lg bg-slate-50 border border-slate-100">
                            <p className="text-[11.5px] text-slate-700 leading-relaxed">
                              {faq.a}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Still need help */}
            <div className="mt-5 rounded-xl bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-200/70 p-4">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-pink-500/15 flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-4 h-4 text-pink-700" strokeWidth={2.4} />
                </div>
                <div className="flex-1">
                  <p className="text-[12.5px] font-bold text-pink-900">Still need help?</p>
                  <p className="text-[11px] text-pink-700/80 mt-0.5 leading-relaxed">
                    Our support team is available 24/7
                  </p>
                  <button
                    onClick={() => setActiveTab('contact')}
                    className="mt-2 h-8 px-3 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors active:scale-95"
                  >
                    Contact Support
                    <ChevronRight className="w-3 h-3" strokeWidth={2.6} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══════ BOTTOM NAV ═══════ */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg">
          <div className="max-w-md mx-auto flex items-center justify-around px-2 py-2">
            {[
              { id: 'home', label: 'Home', icon: Wallet, href: '/' },
              { id: 'history', label: 'History', icon: Clock, href: '/history' },
              { id: 'support', label: 'Support', icon: Headphones, href: '/support' },
              { id: 'profile', label: 'Profile', icon: User, href: '#' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => router.push(item.href)}
                className="flex flex-col items-center gap-0.5 py-1.5 px-3 min-w-[60px]"
              >
                <item.icon
                  className="w-5 h-5"
                  style={{ color: item.id === 'support' ? BKASH_PINK : '#94a3b8' }}
                  strokeWidth={item.id === 'support' ? 2.6 : 2.2}
                />
                <span
                  className="text-[9.5px] font-bold"
                  style={{ color: item.id === 'support' ? BKASH_PINK : '#94a3b8' }}
                >
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}