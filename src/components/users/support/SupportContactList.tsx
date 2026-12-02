'use client';

import { ReactNode } from 'react';
import {
  ChevronRight, Clock, Headphones, Mail, Phone,
} from 'lucide-react';
import { WhatsAppIcon, TelegramIcon } from './icons';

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

interface Props {
  settings: any;
}

export function SupportContactList({ settings }: Props) {
  const contacts: ContactMethod[] = [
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

  return (
    <div>
      <h2 className="text-[13px] font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
        <Headphones className="w-3.5 h-3.5 text-pink-500" />
        Contact Support
      </h2>

      {contacts.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-[13px] font-bold text-slate-700">
            No contact methods
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Please try again later
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {contacts.map((contact) => (
            <a
              key={contact.id}
              href={contact.href}
              target={contact.href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-slate-100 active:scale-[0.99] transition-transform group"
            >
              <div
                className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${contact.gradient}`}
              />
              <div className="flex items-center gap-3 pl-4 pr-3 py-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${contact.gradient} flex items-center justify-center flex-shrink-0 shadow-md text-white`}
                >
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
                <div
                  className={`w-9 h-9 rounded-full ${contact.bg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}
                >
                  <ChevronRight
                    className={`w-4 h-4 ${contact.color}`}
                    strokeWidth={2.6}
                  />
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}