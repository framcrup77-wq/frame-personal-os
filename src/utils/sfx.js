// Synthesized Mechanical Web Audio SFX (Zero external audio files)
// Respects browser autoplay policy by lazily initializing AudioContext on first gesture.

class MechanicalSFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
  }

  ensureContext() {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone({ freq = 900, endFreq = 900, duration = 0.04, type = 'square', gain = 0.03, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  hover() {
    this.playTone({ freq: 1450, endFreq: 1180, duration: 0.022, type: 'triangle', gain: 0.015 });
  }

  click() {
    this.playTone({ freq: 680, endFreq: 1120, duration: 0.038, type: 'square', gain: 0.026 });
  }

  lock() {
    this.playTone({ freq: 520, endFreq: 780, duration: 0.035, type: 'sawtooth', gain: 0.022 });
    this.playTone({ freq: 1040, endFreq: 1320, duration: 0.045, type: 'triangle', gain: 0.025, delay: 0.03 });
  }

  correct() {
    this.playTone({ freq: 880, endFreq: 1175, duration: 0.06, type: 'triangle', gain: 0.04 });
    this.playTone({ freq: 1318, endFreq: 1568, duration: 0.09, type: 'sine', gain: 0.04, delay: 0.055 });
  }

  error() {
    this.playTone({ freq: 210, endFreq: 145, duration: 0.085, type: 'sawtooth', gain: 0.038 });
    this.playTone({ freq: 165, endFreq: 120, duration: 0.11, type: 'square', gain: 0.03, delay: 0.075 });
  }
}

export const sfx = new MechanicalSFX();
