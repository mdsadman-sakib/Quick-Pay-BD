'use client';

import { useCallback, useRef, useState } from 'react';
import { PinGateContext } from '@/hooks/usePinGate';
import { PinModal } from '@/components/shared/PinModal';
import { setPinToken, isPinTokenValid } from '@/components/lib/appLock';

export function PinProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pendingAction = useRef<(() => any) | null>(null);

  const run = useCallback(
    async <T,>(action: () => T | Promise<T>): Promise<T | void> => {
      if (isPinTokenValid()) return action();
      pendingAction.current = action as any;
      setOpen(true);
      return undefined;
    },
    [],
  );

  const handleSuccess = (pinToken: string, expiresAt: number) => {
    setPinToken(pinToken, expiresAt);
    setOpen(false);
    const action = pendingAction.current;
    pendingAction.current = null;
    if (action) {
      try {
        action();
      } catch {}
    }
  };

  const handleClose = () => {
    pendingAction.current = null;
    setOpen(false);
  };

  return (
    <PinGateContext.Provider
      value={{
        withPin: run,
        openPinModal: () => {
          pendingAction.current = null;
          setOpen(true);
        },
        isPinActive: () => isPinTokenValid(),
      }}
    >
      {children}
      <PinModal
        open={open}
        mode="verify"
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </PinGateContext.Provider>
  );
}