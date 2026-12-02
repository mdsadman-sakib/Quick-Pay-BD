
'use client';

import { useCallback, useState } from 'react';

export function useRateModal() {
  const [showRateModal, setShowRateModal] = useState(false);

  const open = useCallback(() => {
    setShowRateModal(true);
  }, []);

  const close = useCallback(() => {
    setShowRateModal(false);
  }, []);

  return {
    show: showRateModal,
    open,
    close,
  };
}
