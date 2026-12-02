'use client';
import { MapPin, Loader2, ShieldCheck, AlertTriangle, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation, Coords } from '@/hooks/useLocation';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (coords: Coords) => void;
}

export function LocationGate({ isOpen, onClose, onSuccess }: Props) {
    const { status, error, request } = useLocation();
    const loading = status === 'requesting';
    const isBlocked = status === 'denied' || status === 'off' || status === 'unavailable';

    if (!isOpen) return null;

    const handleAllow = async () => {
        try {
            const coords = await request();
            onSuccess(coords);
        } catch {
            /* error already in state */
        }
    };

    return (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full sm:max-w-sm bg-card text-card-foreground rounded-t-3xl sm:rounded-3xl shadow-2xl border border-border p-6 animate-in slide-in-from-bottom duration-300">
                {/* Icon */}
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-primary/10 flex items-center justify-center relative">
                    <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl" />
                    <MapPin className="w-8 h-8 text-primary relative" strokeWidth={2.2} />
                </div>

                <h2 className="text-xl font-bold text-center mb-2">লোকেশন প্রয়োজন</h2>
                <p className="text-sm text-muted-foreground text-center leading-relaxed mb-6">
                    আপনার অ্যাকাউন্ট সুরক্ষিত রাখতে এবং সেবা প্রদানের জন্য আমরা লোকেশন যাচাই করছি।
                </p>

                <div className="space-y-2.5 mb-6">
                    <div className="flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs">আপনার লোকেশন শুধুমাত্র নিরাপত্তার জন্য ব্যবহৃত হবে</p>
                    </div>
                    <div className="flex items-start gap-2.5">
                        <Navigation className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs">
                            ব্রাউজারে <b>"Allow location"</b> এ ক্লিক করুন
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="flex items-start gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 mb-4">
                        <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-destructive font-medium leading-relaxed">{error}</p>
                    </div>
                )}

                <div className="space-y-2">
                    <Button
                        onClick={handleAllow}
                        disabled={loading}
                        size="lg"
                        className="w-full h-14 font-bold text-base rounded-xl"
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                লোকেশন খোঁজা হচ্ছে...
                            </span>
                        ) : isBlocked ? (
                            <span className="flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                আবার চেষ্টা করুন
                            </span>
                        ) : (
                            <span className="flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                লোকেশন অনুমতি দিন
                            </span>
                        )}
                    </Button>
                    <Button
                        onClick={onClose}
                        variant="ghost"
                        disabled={loading}
                        className="w-full h-12 text-muted-foreground font-medium rounded-xl"
                    >
                        বাতিল করুন
                    </Button>
                </div>
            </div>
        </div>
    );
}