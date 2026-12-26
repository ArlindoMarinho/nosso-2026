/**
 * audio.js — Trilha nostálgica 8-bit/caixinha de música e efeitos fofos via Web Audio API
 * Não depende de arquivos MP3 externos e funciona 100% offline.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicRunning = false;
    this.musicTimer = null;
    this.stepIndex = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.14, type = 'triangle', volume = 0.08, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  startMusic() {
    if (this.musicRunning) return;
    this.ensureContext();
    this.musicRunning = true;

    // Melodia calma em Fá maior / Ré menor pentatônica (clima pôr do sol nostálgico)
    const melody = [
      349.23, 0, 440.0, 523.25, 587.33, 0, 523.25, 440.0,
      392.0, 0, 440.0, 523.25, 440.0, 0, 349.23, 0,
      293.66, 0, 349.23, 440.0, 523.25, 0, 440.0, 392.0,
      349.23, 0, 392.0, 440.0, 349.23, 0, 0, 0,
    ];
    const bass = [
      174.61, 0, 0, 0, 220.0, 0, 0, 0,
      196.0, 0, 0, 0, 174.61, 0, 0, 0,
      146.83, 0, 0, 0, 174.61, 0, 0, 0,
      196.0, 0, 130.81, 0, 174.61, 0, 0, 0,
    ];

    const tick = () => {
      if (!this.musicRunning) return;
      if (!this.muted && this.ctx && this.ctx.state === 'running') {
        const idx = this.stepIndex % melody.length;
        const m = melody[idx];
        const b = bass[idx];
        if (m > 0) this.playTone(m, 0.34, 'triangle', 0.036, 0);
        if (b > 0) this.playTone(b, 0.55, 'sine', 0.03, 0);
        this.stepIndex++;
      }
      this.musicTimer = window.setTimeout(tick, 340);
    };
    tick();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) {
      this.ensureContext();
      this.playTone(523.25, 0.1, 'triangle', 0.06);
    }
    return this.muted;
  }

  playStep() {
    this.playTone(130 + Math.random() * 25, 0.045, 'sine', 0.018);
  }

  playSwitch() {
    this.playTone(440, 0.08, 'triangle', 0.06, 0);
    this.playTone(587.33, 0.1, 'triangle', 0.06, 0.055);
  }

  playMemoryOpen() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.24, 'triangle', 0.07, i * 0.07));
  }

  playCapybara() {
    // Assovinho fofo de capivara relaxada
    this.playTone(420, 0.09, 'sine', 0.06, 0);
    this.playTone(490, 0.12, 'sine', 0.055, 0.08);
  }

  playMonkey() {
    // Guinchinho alegre de macaquinho
    this.playTone(680, 0.07, 'triangle', 0.06, 0);
    this.playTone(860, 0.08, 'triangle', 0.06, 0.07);
    this.playTone(740, 0.09, 'triangle', 0.05, 0.14);
  }

  playFanfare() {
    const chord = [349.23, 440.0, 523.25, 659.25, 698.46, 880.0];
    chord.forEach((n, i) => this.playTone(n, 0.45, 'triangle', 0.075, i * 0.09));
  }
}

export const sound = new SoundEngine();
