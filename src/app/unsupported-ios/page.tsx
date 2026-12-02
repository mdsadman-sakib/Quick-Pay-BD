import { Smartphone, ShieldAlert } from 'lucide-react';

export default function UnsupportedIosPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-brand-primary to-brand-secondary">
      <div className="max-w-md w-full bg-card rounded-2xl shadow-2xl p-8 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
          <ShieldAlert className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="text-2xl font-bold mb-3">iPhone / iPad Not Supported</h1>
        <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
          QuickPayBD Admin is not available on iOS devices.
        </p>
        <div className="bg-muted rounded-lg p-4 text-left space-y-2 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground mb-1">Please use:</p>
          <p className="flex items-center gap-2"><Smartphone className="w-3.5 h-3.5" /> Android device</p>
          <p className="flex items-center gap-2"><ShieldAlert className="w-3.5 h-3.5" /> Desktop browser</p>
        </div>
      </div>
    </div>
  );
}