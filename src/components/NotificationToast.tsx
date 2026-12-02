'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface Toast {
  id: string;
  title: string;
  body: string;
}

export default function NotificationToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const handler = (e: any) => {
      const d = e?.detail || {};
      const id =
        d?.data?._id || d?.tag || `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [
        ...prev,
        { id, title: d.title || 'Notification', body: d.body || '' },
      ]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6000);
    };

    window.addEventListener('qp-notification', handler);
    return () => window.removeEventListener('qp-notification', handler);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] space-y-2 w-80 max-w-[95vw]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-white rounded-xl shadow-xl border-l-4 border-purple-500 p-3 flex items-start gap-2 animate-slide-in"
        >
          <div className="flex-1">
            <p className="font-semibold text-sm text-gray-800">{t.title}</p>
            <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
              {t.body}
            </p>
          </div>
          <button
            onClick={() =>
              setToasts((prev) => prev.filter((x) => x.id !== t.id))
            }
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}