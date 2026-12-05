'use client';

import { useEffect, useState } from 'react';
import {
  Plus, Save, Trash2, Loader2, RefreshCw, Image as ImageIcon,
  AlertCircle, Link as LinkIcon, Eye, EyeOff, ExternalLink,
  Sparkles, Calendar, ChevronDown, X, Palette, Clock, Type as TypeIcon,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { api, getErrMsg } from '@/components/lib/api';

/* ═══════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════ */
interface Banner {
  _id?: string;
  title: string;
  imageUrl: string;
  link: string;
  order: number;
  enabled: boolean;
  offerType: 'banner' | 'exchange-offer';
  offerTitle: string;
  offerDescription: string;
  ctaLabel: string;
  ctaLink: string;
  startsAt: string | null;
  endsAt: string | null;
  badgeText: string;
  accentColor: string;
}

const emptyBanner = (order = 0): Banner => ({
  title: '',
  imageUrl: '',
  link: '',
  order,
  enabled: true,
  offerType: 'banner',
  offerTitle: '',
  offerDescription: '',
  ctaLabel: 'এখনই দেখুন',
  ctaLink: '',
  startsAt: null,
  endsAt: null,
  badgeText: '',
  accentColor: '#2563eb',
});

const COLOR_PRESETS = [
  { name: 'নীল', value: '#2563eb' },
  { name: 'সবুজ', value: '#16a34a' },
  { name: 'লাল', value: '#dc2626' },
  { name: 'কমলা', value: '#ea580c' },
  { name: 'বেগুনি', value: '#9333ea' },
  { name: 'সোনালি', value: '#d97706' },
];

export default function BannerAdminPage() {
  const toast = useToast();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Banner | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/banners/admin');
      setBanners(res.data?.data ?? []);
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const addNew = () => setDraft(emptyBanner(banners.length + 1));

  const createBanner = async () => {
    if (!draft) return;
    if (!draft.title.trim() || !draft.imageUrl.trim()) {
      toast.show('Warning', 'Title ও Image URL দিন', 'error');
      return;
    }
    setCreating(true);
    try {
      await api.post('/banners/admin', draft);
      toast.show('Created', 'সফলভাবে যোগ হয়েছে', 'success');
      setDraft(null);
      load();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setCreating(false);
    }
  };

  const updateLocal = (id: string, patch: Partial<Banner>) => {
    setBanners((prev) => prev.map((b) => (b._id === id ? { ...b, ...patch } : b)));
  };

  const saveBanner = async (b: Banner) => {
    if (!b._id) return;
    setSavingId(b._id);
    try {
      await api.put(`/banners/admin/${b._id}`, b);
      toast.show('Saved', 'সফলভাবে সংরক্ষিত', 'success');
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setSavingId(null);
    }
  };

  const removeBanner = async (id?: string) => {
    if (!id) return;
    if (!confirm('Delete this banner?')) return;
    try {
      await api.delete(`/banners/admin/${id}`);
      toast.show('Deleted', 'মুছে ফেলা হয়েছে', 'success');
      setBanners((prev) => prev.filter((b) => b._id !== id));
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    }
  };

  const toggleEnabled = async (b: Banner) => {
    if (!b._id) return;
    updateLocal(b._id, { enabled: !b.enabled });
    try {
      await api.put(`/banners/admin/${b._id}`, { enabled: !b.enabled });
    } catch (e) {
      updateLocal(b._id, { enabled: b.enabled });
      toast.show('Error', getErrMsg(e), 'error');
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 max-w-3xl mx-auto min-h-screen bg-slate-50">
      {/* HEADER */}
      <div className="flex flex-col gap-3">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
            <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 shrink-0" />
            <span>Banner / Offer Manager</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            হোম স্ক্রিনের সব ব্যানার ও এক্সচেঞ্জ অফার এখান থেকে কন্ট্রোল করুন
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={load} disabled={loading} className="text-xs sm:text-sm">
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={addNew} className="text-xs sm:text-sm bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" /> Add New
          </Button>
        </div>
      </div>

      {/* DRAFT CARD */}
      {draft && (
        <div className="bg-white border-2 border-emerald-300 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              নতুন Entry তৈরি করুন
            </h2>
            <button
              onClick={() => setDraft(null)}
              className="text-emerald-700 hover:bg-emerald-100 rounded-lg p-1.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 sm:p-4 space-y-4">
            <BannerEditor b={draft} onChange={(patch) => setDraft({ ...draft, ...patch })} />
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" onClick={() => setDraft(null)} className="flex-1">
                বাতিল
              </Button>
              <Button
                onClick={createBanner}
                disabled={creating}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {creating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Create
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* LIST */}
      {loading ? (
        <div className="p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-400" />
        </div>
      ) : banners.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl">
          <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600 mb-1">কোনো entry নেই</p>
          <p className="text-xs text-slate-400">"Add New" click করে প্রথম entry তৈরি করুন</p>
        </div>
      ) : (
        <div className="space-y-3">
          {banners.map((b) => (
            <div key={b._id} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {/* Card header */}
              <div className="px-3 sm:px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0 flex items-center gap-2 flex-1">
                  {b.offerType === 'exchange-offer' ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold shrink-0 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> OFFER
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold shrink-0 flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" /> BANNER
                    </span>
                  )}
                  <span className="text-xs font-bold text-slate-700 truncate">
                    {b.title || '(untitled)'}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => toggleEnabled(b)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                      b.enabled ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100' : 'text-slate-400 bg-slate-100 hover:bg-slate-200'
                    }`}
                    title={b.enabled ? 'Enabled' : 'Disabled'}
                  >
                    {b.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeBanner(b._id)}
                    className="text-rose-600 hover:bg-rose-50 h-9 w-9"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="p-3 sm:p-4 space-y-4">
                <BannerEditor b={b} onChange={(patch) => b._id && updateLocal(b._id, patch)} />

                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <Button
                    size="sm"
                    onClick={() => saveBanner(b)}
                    disabled={savingId === b._id}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {savingId === b._id
                      ? <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      : <Save className="w-4 h-4 mr-1" />}
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Banner Editor (redesigned)
   ═══════════════════════════════════════════════ */
function BannerEditor({ b, onChange }: { b: Banner; onChange: (patch: Partial<Banner>) => void }) {
  const [showExtra, setShowExtra] = useState(false);

  return (
    <div className="space-y-4">
      {/* TYPE SELECTOR — big tap cards */}
      <div>
        <label className="text-[11px] font-bold text-slate-500 uppercase block mb-2">ধরন বাছাই করুন</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onChange({ offerType: 'banner' })}
            className={`p-3 rounded-xl border-2 text-left transition ${
              b.offerType === 'banner'
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <ImageIcon className={`w-5 h-5 mb-1.5 ${b.offerType === 'banner' ? 'text-blue-600' : 'text-slate-400'}`} />
            <p className="text-xs font-bold text-slate-800">🖼️ সাধারণ Banner</p>
            <p className="text-[10px] text-slate-500 mt-0.5">শুধু ছবি দেখাবে</p>
          </button>
          <button
            onClick={() => onChange({ offerType: 'exchange-offer' })}
            className={`p-3 rounded-xl border-2 text-left transition ${
              b.offerType === 'exchange-offer'
                ? 'border-amber-500 bg-amber-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <Sparkles className={`w-5 h-5 mb-1.5 ${b.offerType === 'exchange-offer' ? 'text-amber-600' : 'text-slate-400'}`} />
            <p className="text-xs font-bold text-slate-800">✨ Exchange Offer</p>
            <p className="text-[10px] text-slate-500 mt-0.5">টাইটেল, বাটন, কাউন্টডাউন</p>
          </button>
        </div>
      </div>

      {/* LIVE PREVIEW (for offer) */}
      {b.offerType === 'exchange-offer' && (b.offerTitle || b.offerDescription) && (
        <OfferPreview b={b} />
      )}

      {/* BASIC FIELDS */}
      <div className="space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
        <p className="text-[11px] font-bold text-slate-600 uppercase flex items-center gap-1.5">
          <TypeIcon className="w-3.5 h-3.5" /> মূল তথ্য
        </p>

        <div>
          <FieldLabel>
            {b.offerType === 'exchange-offer' ? 'ভেতরের নাম (শুধু তুমি দেখবে)' : 'Title'}
          </FieldLabel>
          <Input
            value={b.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder={b.offerType === 'exchange-offer' ? 'ঈদ বোনাস ২০২৬' : 'আজকের অফার'}
            className="h-10 bg-white"
          />
        </div>

        <div>
          <FieldLabel required>Image URL</FieldLabel>
          <Input
            value={b.imageUrl}
            onChange={(e) => onChange({ imageUrl: e.target.value })}
            placeholder="https://..."
            className="h-10 font-mono text-xs bg-white"
          />
          {b.imageUrl && (
            <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={b.imageUrl}
                alt="preview"
                className="w-full max-h-32 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-[1fr_90px] gap-2">
          <div>
            <FieldLabel>Link (optional)</FieldLabel>
            <Input
              value={b.link}
              onChange={(e) => onChange({ link: e.target.value })}
              placeholder="/offers"
              className="h-10 text-xs bg-white"
            />
          </div>
          <div>
            <FieldLabel>Order</FieldLabel>
            <Input
              type="number"
              value={b.order}
              onChange={(e) => onChange({ order: Number(e.target.value) })}
              className="h-10 bg-white"
            />
          </div>
        </div>
      </div>

      {/* OFFER-SPECIFIC FIELDS */}
      {b.offerType === 'exchange-offer' && (
        <div className="space-y-3 p-3 bg-amber-50 border-2 border-amber-200 rounded-xl">
          <p className="text-[11px] font-bold text-amber-800 uppercase flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Offer সেটিংস
          </p>

          {/* Main content */}
          <div>
            <FieldLabel required>Offer Title (বড় লেখা)</FieldLabel>
            <Input
              value={b.offerTitle}
              onChange={(e) => onChange({ offerTitle: e.target.value })}
              placeholder="🌙 ঈদে ১০% বোনাস!"
              className="h-10 bg-white"
            />
          </div>

          <div>
            <FieldLabel>Description (ছোট বিবরণ)</FieldLabel>
            <textarea
              value={b.offerDescription}
              onChange={(e) => onChange({ offerDescription: e.target.value })}
              rows={2}
              placeholder="মালয়েশিয়া ও দুবাই এক্সচেঞ্জে ১০% বোনাস..."
              className="w-full text-sm rounded-lg border border-slate-200 p-2.5 bg-white outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 resize-y"
            />
          </div>

          {/* CTA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <FieldLabel>Button লেখা</FieldLabel>
              <Input
                value={b.ctaLabel}
                onChange={(e) => onChange({ ctaLabel: e.target.value })}
                placeholder="অফার নিন"
                className="h-10 bg-white"
              />
            </div>
            <div>
              <FieldLabel>Button Link</FieldLabel>
              <Input
                value={b.ctaLink}
                onChange={(e) => onChange({ ctaLink: e.target.value })}
                placeholder="/exchange-rates"
                className="h-10 bg-white text-xs"
              />
            </div>
          </div>

          {/* Collapsible extra */}
          <button
            onClick={() => setShowExtra(!showExtra)}
            className="w-full flex items-center justify-between px-3 py-2 bg-white rounded-lg border border-amber-200 text-xs font-bold text-amber-800 hover:bg-amber-50"
          >
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              আরও অপশন (Badge, তারিখ, রং)
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showExtra ? 'rotate-180' : ''}`} />
          </button>

          {showExtra && (
            <div className="space-y-3 pt-2">
              <div>
                <FieldLabel>Badge Text</FieldLabel>
                <Input
                  value={b.badgeText}
                  onChange={(e) => onChange({ badgeText: e.target.value })}
                  placeholder="🔥 সীমিত সময়"
                  className="h-10 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <FieldLabel>শুরু হবে</FieldLabel>
                  <Input
                    type="datetime-local"
                    value={b.startsAt ? b.startsAt.slice(0, 16) : ''}
                    onChange={(e) => onChange({ startsAt: e.target.value || null })}
                    className="h-10 bg-white text-xs"
                  />
                </div>
                <div>
                  <FieldLabel>শেষ হবে (countdown)</FieldLabel>
                  <Input
                    type="datetime-local"
                    value={b.endsAt ? b.endsAt.slice(0, 16) : ''}
                    onChange={(e) => onChange({ endsAt: e.target.value || null })}
                    className="h-10 bg-white text-xs"
                  />
                </div>
              </div>

              <div>
                <FieldLabel>
                  <Palette className="w-3 h-3 inline mr-1" /> রং
                </FieldLabel>
                <div className="flex gap-2 flex-wrap">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => onChange({ accentColor: c.value })}
                      className={`h-9 w-9 rounded-lg border-2 transition ${
                        b.accentColor === c.value
                          ? 'border-slate-900 ring-2 ring-offset-2 ring-slate-300 scale-110'
                          : 'border-white shadow-sm hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                  <label className="h-9 w-9 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:bg-white">
                    <input
                      type="color"
                      value={b.accentColor}
                      onChange={(e) => onChange({ accentColor: e.target.value })}
                      className="w-0 h-0 opacity-0"
                    />
                    <Palette className="w-4 h-4 text-slate-400" />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Field Label helper
   ═══════════════════════════════════════════════ */
function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
      {children} {required && <span className="text-rose-500">*</span>}
    </label>
  );
}

/* ═══════════════════════════════════════════════
   Live Preview — offer card যেভাবে দেখাবে
   ═══════════════════════════════════════════════ */
function OfferPreview({ b }: { b: Banner }) {
  const accent = b.accentColor || '#2563eb';

  return (
    <div className="rounded-xl overflow-hidden shadow-lg text-white relative"
      style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}cc 60%, #1e293b 100%)` }}>
      {b.imageUrl && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        </>
      )}
      <div className="relative p-3 space-y-2">
        <p className="text-[9px] font-bold uppercase tracking-wide text-white/70 mb-1">👁️ Live Preview</p>
        {b.badgeText && (
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur text-[9px] font-bold uppercase">
            <Sparkles className="w-2.5 h-2.5" />
            {b.badgeText}
          </div>
        )}
        <h3 className="text-base font-bold leading-tight">{b.offerTitle || 'Offer Title'}</h3>
        {b.offerDescription && (
          <p className="text-[11px] text-white/90 leading-snug line-clamp-2">{b.offerDescription}</p>
        )}
        <button
          type="button"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white text-slate-900 font-bold text-[11px] shadow"
        >
          {b.ctaLabel || 'এখনই দেখুন'} →
        </button>
      </div>
    </div>
  );
}