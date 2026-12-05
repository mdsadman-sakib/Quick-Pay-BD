'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Phone,
  ShieldCheck,
  User,
  X,
  Mail,
  Camera,
  Pencil,
  Check,
  Loader2,
  Compass,
} from 'lucide-react';
import { BKASH_PINK, BKASH_RED } from './constants';
import { api, getErrMsg } from '@/components/lib/api';
import { DIVISIONS } from '@/schemas/auth';
import { useToast } from '@/components/ui/toast';
import { updateStoredUser } from '../lib/auth';


/* ─────────────────────────────────────────────────
 * Base64 compressor (max ~1.5MB)
 * ───────────────────────────────────────────────── */
async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 512;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas not supported'));
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Read failed'));
    reader.readAsDataURL(file);
  });
}

/* ─────────────────────────────────────────────────
 * Helper: detect whether the image is base64 or URL
 * ───────────────────────────────────────────────── */
function isDataUri(src?: string): boolean {
  return typeof src === 'string' && src.startsWith('data:image/');
}

/* ─────────────────────────────────────────────────
 * Avatar renderer — <Image> for URL, <img> for base64
 * ───────────────────────────────────────────────── */
function Avatar({
  src,
  alt,
  initials,
}: {
  src?: string;
  alt: string;
  initials: string;
}) {
  if (!src) {
    return (
      <div className="w-24 h-24 rounded-full bg-white/20 ring-2 ring-white/40 flex items-center justify-center text-white font-bold text-3xl shadow-xl">
        {initials}
      </div>
    );
  }

  if (isDataUri(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={alt}
        className="w-24 h-24 rounded-full object-cover ring-2 ring-white/60 shadow-xl"
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={96}
      height={96}
      priority
      className="w-24 h-24 rounded-full object-cover ring-2 ring-white/60 shadow-xl"
    />
  );
}

/* ─────────────────────────────────────────────────
 * ProfileModal
 * ───────────────────────────────────────────────── */
export function ProfileModal({
  isOpen,
  onClose,
  user,
  userInitials,
  onUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  userInitials: string;
  onUpdated?: (updatedUser: any) => void;
}) {
  const toast = useToast();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [division, setDivision] = useState(user?.division || '');
  const [profileImage, setProfileImage] = useState<string | undefined>(
    user?.profileImage,
  );

  const fileRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens (or user changes)
  useEffect(() => {
    if (!isOpen) return;
    setEditing(false);
    setFullName(user?.fullName || '');
    setEmail(user?.email || '');
    setDivision(user?.division || '');
    setProfileImage(user?.profileImage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isOpen,
    user?.fullName,
    user?.email,
    user?.division,
    user?.profileImage,
  ]);

  if (!isOpen) return null;

  /* ─── Image pick ─── */
  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.show('Error', 'ইমেজ সাইজ সর্বোচ্চ 3MB', 'error');
      return;
    }
    try {
      const compressed = await compressImage(file);
      setProfileImage(compressed);
    } catch {
      toast.show('Error', 'ইমেজ প্রসেস করা যায়নি', 'error');
    }
  };

  /* ─── Save ─── */
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: any = {};
      if (fullName && fullName !== user?.fullName) payload.fullName = fullName;
      if (email !== (user?.email || '')) payload.email = email;
      if (division && division !== user?.division) payload.division = division;
      if (profileImage !== user?.profileImage)
        payload.profileImage = profileImage;

      // Nothing changed → exit edit mode
      if (Object.keys(payload).length === 0) {
        setEditing(false);
        setSaving(false);
        return;
      }

      const res = await api.patch('/auth/profile', payload);

      // ✅ backend response wrapper মেলান
      const updated =
        res.data?.data?.account ||
        res.data?.account ||
        res.data?.data ||
        null;

      if (!updated) {
        throw new Error('Invalid server response');
      }

      // ✅ localStorage merge (helper — single source of truth)
      updateStoredUser(updated);

      // ✅ Parent-কে জানান যাতে UI update হয়
      onUpdated?.(updated);

      toast.show('Success', 'প্রোফাইল আপডেট হয়েছে', 'success');
      setEditing(false);
      onClose();
    } catch (e: any) {
      toast.show('Error', getErrMsg(e) || 'আপডেট ব্যর্থ', 'error');
    } finally {
      setSaving(false);
    }
  };

  /* ─── UI items ─── */
  const items = [
    { label: 'Full Name', value: user?.fullName, icon: User },
    { label: 'Phone', value: user?.phone, icon: Phone },
    { label: 'Email', value: user?.email || '— Not set —', icon: Mail },
    ...(user?.division
      ? [{ label: 'Division', value: user.division, icon: Compass }]
      : []),
    ...(user?.role
      ? [{ label: 'Role', value: user.role, icon: ShieldCheck }]
      : []),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
      >
        {/* ─── Header ─── */}
        <div
          className="relative px-6 pt-10 pb-16 text-center"
          style={{
            background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)`,
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white"
          >
            <X className="w-5 h-5" strokeWidth={2.4} />
          </button>

          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="absolute top-4 left-4 h-10 px-3 rounded-full bg-white/20 flex items-center justify-center text-white gap-1.5"
            >
              <Pencil className="w-4 h-4" />
              <span className="text-xs font-bold">Edit</span>
            </button>
          )}

          <div className="relative z-10">
            <div className="relative mx-auto w-24 h-24 mb-3">
              <Avatar
                src={profileImage}
                alt={user?.fullName || 'Profile'}
                initials={userInitials}
              />

              {editing && (
                <>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-white shadow-lg flex items-center justify-center text-slate-800"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={onPickImage}
                    className="hidden"
                  />
                </>
              )}
            </div>

            <h3 className="text-xl font-bold text-white">
              {user?.fullName || 'QuickPay User'}
            </h3>
            <div className="inline-flex items-center gap-1.5 mt-2 bg-white/20 px-3 py-1 rounded-full">
              <ShieldCheck
                className="w-3.5 h-3.5 text-yellow-300"
                strokeWidth={2.6}
              />
              <p className="text-[10px] font-bold text-white uppercase">
                Verified Account
              </p>
            </div>
          </div>
        </div>

        {/* ─── Body ─── */}
        <div className="px-5 pb-6 -mt-8">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-lg p-5 space-y-4 relative z-20">
            {!editing ? (
              /* ─── VIEW MODE ─── */
              items.map((item, i) => (
                <div key={i}>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center flex-shrink-0">
                      <item.icon
                        className="w-5 h-5"
                        style={{ color: BKASH_PINK }}
                        strokeWidth={2.4}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </p>
                      <p className="text-[14px] font-bold text-slate-800 mt-0.5 truncate capitalize">
                        {item.value || '—'}
                      </p>
                    </div>
                  </div>
                  {i < items.length - 1 && (
                    <div className="h-px bg-slate-100 mt-4" />
                  )}
                </div>
              ))
            ) : (
              /* ─── EDIT MODE ─── */
              <>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[14px] font-semibold text-slate-800 outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 block">
                    Email (for password/PIN reset)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[14px] font-semibold text-slate-800 outline-none focus:border-slate-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 block">
                    Division
                  </label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[14px] font-semibold text-slate-800 outline-none focus:border-slate-400"
                  >
                    <option value="">Select Division</option>
                    {DIVISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setEditing(false);
                      setFullName(user?.fullName || '');
                      setEmail(user?.email || '');
                      setDivision(user?.division || '');
                      setProfileImage(user?.profileImage);
                    }}
                    className="flex-1 h-12 rounded-xl font-bold text-[14px] bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 h-12 rounded-xl font-bold text-[14px] text-white flex items-center justify-center gap-2 disabled:opacity-60"
                    style={{
                      background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)`,
                    }}
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" /> Save
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>

          {!editing && (
            <button
              onClick={onClose}
              className="w-full mt-5 h-12 rounded-xl text-white font-bold text-[14px] active:scale-95 transition-transform"
              style={{
                background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)`,
              }}
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}