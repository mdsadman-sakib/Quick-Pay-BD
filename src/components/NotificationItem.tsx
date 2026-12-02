'use client';

import { AppNotification } from '@/types/notification';
import { useNotifications } from '@/contexts/NotificationContext';
import { Trash2, Check } from 'lucide-react';

interface Props {
  n: AppNotification;
  onClose?: () => void;
  compact?: boolean;
}

export default function NotificationItem({ n, onClose, compact }: Props) {
  const { markRead, remove } = useNotifications();

  const onClick = async () => {
    if (!n.read) {
      try {
        await markRead(n._id);
      } catch {}
    }
    onClose?.();
  };

  const onDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await remove(n._id);
    } catch {}
  };

  return (
    <div
      onClick={onClick}
      className={`flex items-start gap-2.5 p-3 border-b border-slate-100 last:border-0 cursor-pointer transition-colors ${
        n.read
          ? 'bg-white hover:bg-slate-50'
          : 'bg-purple-50/60 hover:bg-purple-100/70'
      }`}
    >
      {!n.read && (
        <span className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
      )}

      <div className="flex-1 min-w-0">
        <p className="font-bold text-[13px] text-slate-900 leading-tight">
          {n.title}
        </p>
        <p
          className={`text-[11.5px] text-slate-600 mt-1 leading-snug break-words ${
            compact ? 'line-clamp-2' : ''
          }`}
        >
          {n.body}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <p className="text-[10.5px] text-slate-400 font-medium">
            {new Date(n.createdAt).toLocaleString('bn-BD', {
              dateStyle: 'short',
              timeStyle: 'short',
            })}
          </p>
          {n.read && (
            <span className="inline-flex items-center gap-0.5 text-[9.5px] text-emerald-600 font-bold">
              <Check className="w-2.5 h-2.5" />
              read
            </span>
          )}
        </div>
      </div>

      <button
        onClick={onDelete}
        className="text-slate-300 hover:text-red-500 p-1 flex-shrink-0 transition-colors"
        aria-label="Delete"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}