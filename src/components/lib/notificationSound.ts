// components/lib/notificationSound.ts
'use client';

let audioCtx: AudioContext | null = null;
let audioElement: HTMLAudioElement | null = null;
let unlocked = false;
let volume = 0.8;

// ─────────────────────────────────────────────
// AudioContext (lazy)
// ─────────────────────────────────────────────
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    return audioCtx;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────
// HTMLAudioElement (lazy)
// ─────────────────────────────────────────────
function getAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!audioElement) {
    audioElement = new Audio('/sounds/notification.mp3');
    audioElement.preload = 'auto';
    audioElement.volume = volume;
  }
  return audioElement;
}

// ─────────────────────────────────────────────
// Unlock on first user interaction
// ─────────────────────────────────────────────
export function autoUnlockOnFirstInteraction(): void {
  if (typeof window === 'undefined' || unlocked) return;

  const unlock = async () => {
    try {
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        await ctx.resume();
      }
      const el = getAudioElement();
      if (el) {
        try {
          el.muted = true;
          await el.play();
          el.pause();
          el.currentTime = 0;
          el.muted = false;
        } catch {}
      }
      unlocked = true;
    } catch {}
    window.removeEventListener('click', unlock);
    window.removeEventListener('touchstart', unlock);
    window.removeEventListener('keydown', unlock);
  };

  window.addEventListener('click', unlock, { once: true, passive: true });
  window.addEventListener('touchstart', unlock, { once: true, passive: true });
  window.addEventListener('keydown', unlock, { once: true });
}

// ─────────────────────────────────────────────
// Volume
// ─────────────────────────────────────────────
export function setSoundVolume(v: number): void {
  volume = Math.max(0, Math.min(1, Number(v) || 0));
  if (audioElement) audioElement.volume = volume;
}

// ─────────────────────────────────────────────
// MAIN: sound + vibrate together
// ─────────────────────────────────────────────
export function playNotificationSound(_id?: string): void {
  vibrate();
  playSound();
}

// ─────────────────────────────────────────────
// Sound player
// ─────────────────────────────────────────────
function playSound(): void {
  if (typeof window === 'undefined') return;

  const el = getAudioElement();
  if (el) {
    el.currentTime = 0;
    el.volume = volume;
    el.play().catch(() => beep());
    return;
  }
  beep();
}

// ─────────────────────────────────────────────
// Fallback beep (880Hz ping)
// ─────────────────────────────────────────────
function beep(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, volume * 0.3),
      ctx.currentTime + 0.01,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

// ─────────────────────────────────────────────
// Vibrate pattern
// ─────────────────────────────────────────────
function vibrate(): void {
  if (typeof navigator === 'undefined') return;
  if (!('vibrate' in navigator)) return;
  try {
    navigator.vibrate([200, 100, 200, 100, 300]);
  } catch {}
}