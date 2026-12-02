'use client';
import { createContext, useContext } from 'react';

export interface PinGateContextValue {
  withPin: <T>(action: () => T | Promise<T>) => Promise<T | void>;
  openPinModal: () => void;
  isPinActive: () => boolean;
}

export const PinGateContext = createContext<PinGateContextValue>({
  withPin: async (fn) => fn(),
  openPinModal: () => {},
  isPinActive: () => false,
});

export const usePinGate = () => useContext(PinGateContext);