// src/components/shared/consolePersist.ts
// 💾 Console logs কে capture করে sessionStorage-এ save + next page-এ replay

export type CapturedEntry = { method: string; args: any[] };
export type CapturedLog = CapturedEntry[];

const STORAGE_KEY = 'quickpay_register_logs';

export function createLogCapture() {
  const captured: CapturedLog = [];

  const emit = (method: string, args: any[]) => {
    captured.push({ method, args, ts: Date.now() } as any);
    try {
      (console as any)[method](...args);
    } catch {}
  };

  const log = {
    step: (n: number, title: string) =>
      emit('log', [
        `%c▶ STEP ${n}: ${title}`,
        'background:#4f46e5;color:#fff;padding:4px 10px;border-radius:4px;font-weight:bold',
      ]),
    info: (label: string, data?: any) =>
      emit('log', [`%c[${label}]`, 'color:#0ea5e9;font-weight:bold', data ?? '']),
    ok: (label: string, data?: any) =>
      emit('log', [`%c✅ [${label}]`, 'color:#10b981;font-weight:bold', data ?? '']),
    warn: (label: string, data?: any) =>
      emit('warn', [`%c⚠️ [${label}]`, 'color:#f59e0b;font-weight:bold', data ?? '']),
    err: (label: string, data?: any) =>
      emit('error', [`%c❌ [${label}]`, 'color:#ef4444;font-weight:bold', data ?? '']),
    data: (label: string, data: any) => {
      emit('log', [`%c📦 [${label}]`, 'color:#8b5cf6;font-weight:bold']);
      emit('dir', [data, { depth: null, colors: true }]);
    },
    table: (data: any) => emit('table', [data]),
    banner: (text: string, color = '#10b981') =>
      emit('log', [
        `%c${text}`,
        `background:${color};color:#fff;padding:6px 14px;border-radius:6px;font-weight:bold;font-size:14px`,
      ]),
    divider: () =>
      emit('log', [
        '%c────────────────────────────────────────────────',
        'color:#94a3b8',
      ]),
    /** পুরনো log মুছে ফেলে (শুধু new register শুরু হলে) */
    reset: () => {
      captured.length = 0;
      console.clear();
    },
    /** API response state-এর snapshot নেয় (যাতে mutable reference না থাকে) */
    snapshot: () => JSON.parse(JSON.stringify(captured)),
  };

  return {
    log,
    captured,

    /** Redirect-এর আগে sessionStorage-এ save */
    save: () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(captured));
      } catch (e) {
        console.warn('Failed to save logs:', e);
      }
    },

    /** window.__registerLogs() দিয়ে anytime reprint */
    expose: () => {
      if (typeof window === 'undefined') return;
      (window as any).__registerLogs = () => {
        console.clear();
        replayLogs(captured);
      };
    },
  };
}

/** যেকোনো captured log array কে console-এ replay করে */
export function replayLogs(entries: CapturedLog) {
  if (!entries || !entries.length) return;

  console.log(
    '%c🔄 REPLAYING REGISTER LOGS',
    'background:#f59e0b;color:#fff;padding:6px 14px;border-radius:6px;font-weight:bold;font-size:14px',
  );
  console.log(
    `%c${entries.length} entries · ${new Date().toLocaleTimeString()}`,
    'color:#94a3b8;font-style:italic',
  );

  entries.forEach(({ method, args }) => {
    try {
      (console as any)[method](...args);
    } catch {}
  });

  console.log(
    '%c✨ Tip: window.__registerLogs() দিয়ে আবার print করতে পারবে',
    'color:#6366f1;font-style:italic',
  );
}

/** sessionStorage থেকে load করে replay করে (auto-call next page-এ) */
export function loadAndReplayLogs(): boolean {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    sessionStorage.removeItem(STORAGE_KEY);
    const entries: CapturedLog = JSON.parse(raw);
    replayLogs(entries);
    return true;
  } catch {
    return false;
  }
}