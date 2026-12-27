// Subtle Web Audio API chimes + optional mobile vibration (works offline, zero audio assets needed)

export type FeedbackEvent = 'tap' | 'bet' | 'win' | 'wicket' | 'six' | 'refresh';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'sine'
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + startOffset + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function triggerFeedback(
  event: FeedbackEvent,
  options: { soundEnabled: boolean; hapticsEnabled: boolean }
): void {
  if (options.hapticsEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      if (event === 'win') navigator.vibrate([30, 40, 50]);
      else if (event === 'wicket') navigator.vibrate([45, 30, 45]);
      else if (event === 'six') navigator.vibrate([25, 20, 35]);
      else if (event === 'bet') navigator.vibrate(25);
      else if (event === 'refresh') navigator.vibrate(15);
      else navigator.vibrate(10);
    } catch {
      // Ignore vibration errors in restricted browsers
    }
  }

  if (!options.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (event) {
      case 'win':
        playTone(ctx, 523.25, 0, 0.14, 0.08, 'triangle');
        playTone(ctx, 659.25, 0.11, 0.16, 0.08, 'triangle');
        playTone(ctx, 783.99, 0.22, 0.28, 0.1, 'triangle');
        break;
      case 'six':
        playTone(ctx, 440, 0, 0.12, 0.07, 'triangle');
        playTone(ctx, 659.25, 0.1, 0.22, 0.09, 'triangle');
        break;
      case 'wicket':
        playTone(ctx, 320, 0, 0.14, 0.08, 'sawtooth');
        playTone(ctx, 210, 0.12, 0.22, 0.07, 'triangle');
        break;
      case 'bet':
        playTone(ctx, 587.33, 0, 0.11, 0.06, 'sine');
        playTone(ctx, 783.99, 0.08, 0.14, 0.05, 'sine');
        break;
      case 'refresh':
        playTone(ctx, 493.88, 0, 0.09, 0.04, 'sine');
        break;
      case 'tap':
      default:
        playTone(ctx, 620, 0, 0.05, 0.025, 'sine');
        break;
    }
  } catch {
    // Ignore audio errors
  }
}
