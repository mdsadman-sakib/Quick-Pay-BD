'use client';
import { useEffect, useState } from 'react';
import { MapPin, Lock, AlertTriangle, Navigation } from 'lucide-react';
import { useLocation } from '@/hooks/useLocation';
import { Button } from '@/components/ui/button';

export function LocationGuard({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  const [retries, setRetries] = useState(0);

  // ✅ Hook গুলো সবার আগে কল করতে হবে
  useEffect(() => {
    if (loc.status === 'granted') return;
    const t = setInterval(() => setRetries((r) => r + 1), 10000);
    return () => clearInterval(t);
  }, [loc.status]);

  // ✅ DEV BYPASS — location bypass in development
  if (process.env.NODE_ENV === 'development') {
    return <>{children}</>;
  }

  if (loc.status === 'granted') return <>{children}</>;

  // ✅ FIX: 'checking' এর জায়গায় 'idle' এবং 'requesting' ব্যবহার করা হয়েছে
  const config: Record<string, { title: string; icon: typeof MapPin; tint: string }> = {
    idle: { title: 'Verifying your location…', icon: MapPin, tint: 'text-primary' },
    requesting: { title: 'Verifying your location…', icon: MapPin, tint: 'text-primary' },
    denied: { title: 'Location Permission Required', icon: Lock, tint: 'text-amber-500' },
    off: { title: 'Location Services Off', icon: AlertTriangle, tint: 'text-amber-500' },
    unavailable: { title: 'Location Unavailable', icon: AlertTriangle, tint: 'text-destructive' },
  };

  // TypeScript এর জন্য কাস্টিং করা হলো
  const cfg = config[loc.status as keyof typeof config];
  const Icon = cfg?.icon || MapPin;
  
  // 'idle' অথবা 'requesting' যেকোনোটি হলে সেটাকে চেকিং (লোডিং) ধরা হবে
  const isChecking = loc.status === 'idle' || loc.status === 'requesting';

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-brand-primary to-brand-secondary">
      <div className="max-w-md w-full bg-card rounded-2xl shadow-2xl p-8 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-6">
          {/* ✅ isChecking ভেরিয়েবলটি ব্যবহার করা হয়েছে */}
          <Icon className={`w-8 h-8 ${cfg?.tint} ${isChecking ? 'animate-pulse' : ''}`} />
        </div>
        <h1 className="text-xl font-bold mb-2">{cfg?.title || 'Checking Location'}</h1>
        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
          {loc.error || 'Location access is mandatory and cannot be disabled.'}
        </p>
        
        {/* ✅ এখানেও isChecking ব্যবহার করা হলো */}
        {!isChecking && (
          <>
            <div className="bg-muted rounded-lg p-4 mb-6 text-left text-xs space-y-1.5">
              <p className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <Navigation className="w-3.5 h-3.5" /> Enable location:
              </p>
              <p>1. Allow location for this site</p>
              <p>2. Turn on device GPS</p>
              <p>3. Tap Retry</p>
            </div>
            <Button className="w-full" size="lg" onClick={() => window.location.reload()}>
              Retry Location
            </Button>
            {retries > 3 && (
              <p className="text-xs text-destructive mt-4">⚠️ Location cannot be bypassed.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}