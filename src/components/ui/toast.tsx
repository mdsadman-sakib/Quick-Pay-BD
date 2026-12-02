'use client';
import * as React from 'react';
import * as T from '@radix-ui/react-toast';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { cn } from '../lib/utils';

type Variant = 'default' | 'success' | 'error';

interface Item {
  id: number;
  title: string;
  description?: string;
  variant: Variant;
}

interface Ctx {
  show: (title: string, description?: string, variant?: Variant) => void;
}

const ToastCtx = React.createContext<Ctx>({ show: () => {} });

export const useToast = () => React.useContext(ToastCtx);

const iconMap = {
  success: CheckCircle2,
  error: AlertCircle,
  default: Info,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<Item[]>([]);

  const show = React.useCallback(
    (title: string, description?: string, variant: Variant = 'default') => {
      const id = Date.now() + Math.random();
      setItems((s) => [...s, { id, title, description, variant }]);
      setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 5000);
    },
    [],
  );

  return (
    <ToastCtx.Provider value={{ show }}>
      <T.Provider swipeDirection="right">
        {children}
        {items.map((t) => {
          const Icon = iconMap[t.variant];
          return (
            <T.Root
              key={t.id}
              open
              onOpenChange={(o) => {
                if (!o) setItems((s) => s.filter((x) => x.id !== t.id));
              }}
              className={cn(
                'rounded-xl border shadow-lg p-4 flex items-start gap-3 bg-card text-card-foreground animate-slide-in-right',
                t.variant === 'success' && 'border-emerald-500/50',
                t.variant === 'error' && 'border-destructive/50',
              )}
            >
              <Icon
                className={cn(
                  'w-5 h-5 shrink-0 mt-0.5',
                  t.variant === 'success' && 'text-emerald-600',
                  t.variant === 'error' && 'text-destructive',
                  t.variant === 'default' && 'text-primary',
                )}
              />
              <div className="flex-1 min-w-0">
                <T.Title className="font-semibold text-sm">{t.title}</T.Title>
                {t.description && (
                  <T.Description className="text-xs text-muted-foreground mt-1">
                    {t.description}
                  </T.Description>
                )}
              </div>
              <T.Close className="shrink-0 opacity-60 hover:opacity-100">
                <X className="w-4 h-4" />
              </T.Close>
            </T.Root>
          );
        })}
        <T.Viewport className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-96 max-w-[calc(100vw-2rem)]" />
      </T.Provider>
    </ToastCtx.Provider>
  );
}