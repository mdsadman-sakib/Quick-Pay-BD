'use client';

/**
 * Sound Manager (Web Push-only)
 * - Autoplay restriction handle (first interaction unlock)
 * - Same notification 2s-এ repeat হলে skip
 * - Volume control
 */

let audioCtx: AudioContext | null = null;
let audioBuffer: AudioBuffer | null = null;
let isUnlocked = false;
let lastPlayedAt = 0;
let lastPlayedKey = '';
let volume = 0.8;

const SOUND_URL = '/sounds/notification.mp3';
const MIN_INTERVAL = 1500; // ms
const REPEAT_WINDOW = 2000; // ms

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  return audioCtx;
}

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  try {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
    isUnlocked = true;
  } catch (e) {
    console.warn('[sound] unlock failed:', e);
  }
}

export async function preloadSound() {
  try {
    if (typeof window === 'undefined') return;
    const ctx = ensureContext();
    if (!ctx) return;
    if (audioBuffer) return;
    const res = await fetch(SOUND_URL);
    if (!res.ok) return;
    const arr = await res.arrayBuffer();
    audioBuffer = await ctx.decodeAudioData(arr);
  } catch (e) {
    console.warn('[sound] preload failed:', e);
  }
}

export function setSoundVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
}

export async function playNotificationSound(key?: string) {
  if (typeof window === 'undefined') return;

  const now = Date.now();
  if (now - lastPlayedAt < MIN_INTERVAL) return;

  const k = key || 'default';
  if (k === lastPlayedKey && now - lastPlayedAt < REPEAT_WINDOW) return;

  try {
    const ctx = ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    if (!audioBuffer) {
      await preloadSound();
    }

    if (!audioBuffer) {
      // Fallback HTMLAudio যদি AudioBuffer কোনো কারণে লোড না হয়ে থাকে
      const audio = new Audio(SOUND_URL);
      audio.volume = volume;
      await audio.play().catch(() => {});
      lastPlayedAt = now;
      lastPlayedKey = k;
      return;
    }

    isUnlocked = true;
    lastPlayedAt = now;
    lastPlayedKey = k;

    const src = ctx.createBufferSource();
    src.buffer = audioBuffer;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);
  } catch (e) {
    console.warn('[sound] play failed:', e);
  }
}

export function autoUnlockOnFirstInteraction() {
  if (typeof window === 'undefined') return;
  const handler = () => {
    unlockAudio();
    preloadSound();
    window.removeEventListener('click', handler);
    window.removeEventListener('pointerdown', handler);
    window.removeEventListener('touchstart', handler);
    window.removeEventListener('keydown', handler);
  };
  window.addEventListener('click', handler, { once: true });
  window.addEventListener('pointerdown', handler, { once: true });
  window.addEventListener('touchstart', handler, { once: true });
  window.addEventListener('keydown', handler, { once: true });
}