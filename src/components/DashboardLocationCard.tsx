'use client';
import { useEffect, useState } from 'react';
import {
  MapPin, ExternalLink, Navigation, Loader2, AlertCircle,
  ShieldCheck, Info, RefreshCw, LogIn, UserPlus,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

import { useLocation } from '@/hooks/useLocation';
import { readUserSession, StoredLocation } from './shared/userSessionStore';

function useReverseGeocode(loc?: { lat: number; lng: number } | null) {
  const [city, setCity] = useState<string | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!loc?.lat || !loc?.lng) return;
    setCity(null);
    setArea(null);

    const key = `geo_city_${loc.lat.toFixed(3)}_${loc.lng.toFixed(3)}`;
    try {
      const c = sessionStorage.getItem(key);
      if (c) {
        const { city: ci, area: a } = JSON.parse(c);
        setCity(ci);
        setArea(a);
        return;
      }
    } catch {}

    let cancel = false;
    setLoading(true);
    fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json&accept-language=bn,en&zoom=14`,
      { headers: { Accept: 'application/json' } },
    )
      .then((r) => r.json())
      .then((d) => {
        if (cancel) return;
        const a = d.address || {};
        const ci =
          a.city || a.town || a.village || a.county ||
          a.state_district || a.state || null;
        const ar = a.suburb || a.neighbourhood || a.quarter || a.road || null;
        setCity(ci);
        setArea(ar);
        try { sessionStorage.setItem(key, JSON.stringify({ city: ci, area: ar })); } catch {}
      })
      .catch(() => {})
      .finally(() => { if (!cancel) setLoading(false); });

    return () => { cancel = true; };
  }, [loc?.lat, loc?.lng]);

  return { city, area, loading };
}

export function DashboardLocationCard() {
  const [stored, setStored] = useState<{ loc: StoredLocation; flow: 'LOGIN' | 'REGISTER' } | null>(null);
  const { status, coords, request } = useLocation();

  // ── Read on mount ─────────────────────────
  useEffect(() => {
    const session = readUserSession();
    if (session?.location) {
      console.log('📖 [DASHBOARD] Loaded from sessionStorage:', session);
      setStored({ loc: session.location, flow: session.flow });
    } else {
      console.log('📖 [DASHBOARD] No saved location found in sessionStorage');
    }
  }, []);

  // ── If fresh coords obtained via hook, prefer those ──
  useEffect(() => {
    if (status === 'granted' && coords) {
      console.log('📍 [DASHBOARD] Hook location:', coords);
    }
  }, [status, coords]);

  const activeCoords =
    coords
      ? { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy }
      : stored?.loc
      ? { lat: stored.loc.lat, lng: stored.loc.lng, accuracy: stored.loc.accuracy }
      : null;

  const { city, area, loading } = useReverseGeocode(activeCoords);
  const mapsUrl = activeCoords ? `https://www.google.com/maps?q=${activeCoords.lat},${activeCoords.lng}` : null;

  return (
    <Card className="overflow-hidden border-0 shadow-lg">
      <CardContent className="p-0">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 px-5 py-4">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.3),transparent_60%)] pointer-events-none" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur ring-1 ring-white/20 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">আপনার লোকেশন</h3>
                <p className="text-[10.5px] text-indigo-200/80">
                  {stored?.flow === 'REGISTER' ? 'রেজিস্ট্রেশনের সময়' : 'সর্বশেষ লগইন'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => request().catch(() => {})}
              disabled={status === 'requesting'}
              className="rounded-full text-white hover:bg-white/10 hover:text-white"
              aria-label="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${status === 'requesting' ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4">
          {activeCoords ? (
            <div className="space-y-3">
              {/* City */}
              <div className="flex items-start gap-2.5">
                <Navigation className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-1" />
                <div className="min-w-0 flex-1">
                  {loading ? (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 py-0.5">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      অ্যাড্রেস খোঁজা হচ্ছে...
                    </div>
                  ) : (
                    <p className="text-base font-bold text-slate-900 leading-snug">
                      {area ? `${area}, ` : ''}{city || 'অজানা এলাকা'}
                    </p>
                  )}
                  <p className="text-[10.5px] font-mono text-slate-500 mt-0.5">
                    {activeCoords.lat.toFixed(5)}, {activeCoords.lng.toFixed(5)}
                    {activeCoords.accuracy ? ` · ±${Math.round(activeCoords.accuracy)}m` : ''}
                  </p>
                </div>
              </div>

              {/* Badge row */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  যাচাই সম্পন্ন
                </span>
                {stored && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-100 text-slate-600 ring-1 ring-slate-200/60 px-2 py-0.5 rounded-full">
                    {stored.flow === 'REGISTER' ? (
                      <><UserPlus className="w-3 h-3" /> রেজিস্ট্রেশন</>
                    ) : (
                      <><LogIn className="w-3 h-3" /> লগইন</>
                    )}
                  </span>
                )}
              </div>

              {/* Map link */}
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2.5 hover:bg-slate-50 transition-colors"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                    Google Maps-এ দেখুন
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-amber-50 ring-1 ring-amber-200 p-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-amber-900">কোনো লোকেশন নেই</p>
                  <p className="text-[11px] text-amber-800/80 mt-0.5 leading-relaxed">
                    এখনো কোনো লোকেশন সংরক্ষিত হয়নি। "Refresh" চাপুন।
                  </p>
                  <Button
                    onClick={() => request().catch(() => {})}
                    size="sm"
                    variant="outline"
                    className="mt-2 h-7 text-[11px] rounded-lg"
                  >
                    <MapPin className="w-3 h-3 mr-1" />
                    লোকেশন দিন
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}