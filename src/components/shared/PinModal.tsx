'use client';
import { useState } from 'react';
import { Lock, Loader2, Eye, EyeOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { api, getErrMsg } from '../lib/api';

interface Props { open: boolean; mode?: 'verify' | 'setup'; actionLabel?: string; onClose: () => void; onSuccess: (pinToken: string, expiresAt: number) => void; }

export function PinModal({ open, mode = 'verify', actionLabel, onClose, onSuccess }: Props) {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reset = () => { setPin(''); setConfirmPin(''); setPassword(''); setShow(false); setLoading(false); setError(''); };
  const handleClose = () => { reset(); onClose(); };

  const submitVerify = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const res = await api.post('/admin/auth/verify-pin', { pin });
      const { pinToken, expiresAt } = res.data.data;
      reset();
      onSuccess(pinToken, expiresAt);
    } catch (err) { setError(getErrMsg(err)); setPin(''); }
    finally { setLoading(false); }
  };

  const submitSetup = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (pin.length !== 4) return setError('PIN must be exactly 4 digits');
    if (pin !== confirmPin) return setError('PINs do not match');
    setLoading(true);
    try {
      await api.post('/admin/auth/set-pin', { password, pin });
      const res = await api.post('/admin/auth/verify-pin', { pin });
      const { pinToken, expiresAt } = res.data.data;
      reset();
      onSuccess(pinToken, expiresAt);
    } catch (err) { setError(getErrMsg(err)); }
    finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="max-w-sm">
        <div className="text-center mb-4">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-3"><Lock className="w-6 h-6 text-primary" /></div>
          <DialogTitle className="mb-1">{mode === 'setup' ? 'Set your transaction PIN' : 'Enter your PIN'}</DialogTitle>
          <p className="text-xs text-muted-foreground">
            {mode === 'setup' ? 'Create a 4-digit PIN to authorize sensitive actions.' : actionLabel ? `PIN required to ${actionLabel}.` : 'PIN required to continue.'}
          </p>
        </div>
        <form onSubmit={mode === 'verify' ? submitVerify : submitSetup} className="space-y-3">
          {mode === 'setup' && (
            <div><Label>Account password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></div>
          )}
          <div>
            <Label>{mode === 'setup' ? 'New 4-digit PIN' : 'PIN'}</Label>
            <div className="relative">
              <Input type={show ? 'text' : 'password'} inputMode="numeric" maxLength={4} autoFocus placeholder="••••"
                value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="text-center text-2xl tracking-[0.5em] font-bold pr-10" required />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" tabIndex={-1}>
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {mode === 'setup' && (
            <div><Label>Confirm PIN</Label><Input type={show ? 'text' : 'password'} inputMode="numeric" maxLength={4} placeholder="••••"
              value={confirmPin} onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="text-center text-2xl tracking-[0.5em] font-bold" required /></div>
          )}
          {error && <p className="text-xs text-destructive bg-destructive/10 rounded-lg p-2.5">{error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={loading || pin.length !== 4}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === 'setup' ? 'Set PIN & Continue' : 'Verify'}
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={handleClose} disabled={loading}>Cancel</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}