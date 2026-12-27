/**
 * audio.js — Trilha 16-Bit SNES pastoral estilo Stardew Valley via Web Audio API
 * Múltiplos canais (flauta suave com vibrato, harpa/violão dedilhado e baixo quente),
 * 100% offline sem precisar de arquivos externos.
 */

class SoundEngine16Bit {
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

  /**
   * Voz 16-bit rica (oscilador principal + 2º harmônico suave + filtro passa-baixa)
   */
  playVoice(freq, duration = 0.25, opts = {}) {
    if (this.muted || !freq) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const {
      type = 'triangle',
      harmonicType = 'sine',
      harmonicGain = 0.22,
      volume = 0.06,
      delay = 0,
      cutoff = 2400,
      attack = 0.018,
      vibrato = false,
    } = opts;

    const now = ctx.currentTime + delay;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = type;
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = harmonicType;
    osc2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(harmonicGain, now);

    if (vibrato) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(5.2, now);
      lfoGain.gain.setValueAtTime(freq * 0.008, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfo.start(now);
      lfo.stop(now + duration + 0.04);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, cutoff * 0.45), now + duration);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(volume, now + attack);
    master.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.04);
    osc2.stop(now + duration + 0.04);
  }

  startMusic() {
    if (this.musicRunning) return;
    this.ensureContext();
    this.musicRunning = true;

    // Melodia pastoral 16-bit em Sol Maior (clima fazenda ensolarada Stardew Valley)
    const flute = [
      392.0, 0, 493.88, 587.33, 659.25, 0, 587.33, 493.88,
      440.0, 0, 493.88, 587.33, 493.88, 0, 392.0, 0,
      329.63, 0, 392.0, 493.88, 587.33, 0, 493.88, 440.0,
      392.0, 0, 440.0, 493.88, 392.0, 0, 0, 0,
    ];
    // Dedilhado de harpa/violão 16-bit
    const harp = [
      196.0, 246.94, 293.66, 392.0, 196.0, 246.94, 293.66, 392.0,
      220.0, 261.63, 329.63, 440.0, 196.0, 246.94, 293.66, 392.0,
      164.81, 196.0, 246.94, 329.63, 196.0, 246.94, 293.66, 392.0,
      220.0, 293.66, 369.99, 293.66, 196.0, 246.94, 293.66, 0,
    ];
    // Baixo acústico suave
    const bass = [
      98.0, 0, 0, 0, 146.83, 0, 0, 0,
      110.0, 0, 0, 0, 98.0, 0, 0, 0,
      82.41, 0, 0, 0, 98.0, 0, 0, 0,
      110.0, 0, 146.83, 0, 98.0, 0, 0, 0,
    ];

    const tick = () => {
      if (!this.musicRunning) return;
      if (!this.muted && this.ctx && this.ctx.state === 'running') {
        const i = this.stepIndex % flute.length;
        if (flute[i]) {
          this.playVoice(flute[i], 0.48, {
            type: 'sine',
            harmonicType: 'triangle',
            harmonicGain: 0.14,
            volume: 0.032,
            cutoff: 1900,
            attack: 0.035,
            vibrato: true,
          });
        }
        if (harp[i]) {
          this.playVoice(harp[i], 0.28, {
            type: 'triangle',
            harmonicType: 'sine',
            harmonicGain: 0.28,
            volume: 0.024,
            cutoff: 2600,
            attack: 0.008,
          });
        }
        if (bass[i]) {
          this.playVoice(bass[i], 0.72, {
            type: 'sine',
            harmonicGain: 0.08,
            volume: 0.036,
            cutoff: 900,
            attack: 0.02,
          });
        }
        this.stepIndex++;
      }
      this.musicTimer = window.setTimeout(tick, 310);
    };
    tick();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) {
      this.ensureContext();
      this.playVoice(587.33, 0.14, { volume: 0.05 });
    }
    return this.muted;
  }

  playStep() {
    this.playVoice(125 + Math.random() * 28, 0.05, {
      type: 'sine',
      harmonicGain: 0.05,
      volume: 0.018,
      cutoff: 600,
      attack: 0.005,
    });
  }

  playSwitch() {
    this.playVoice(493.88, 0.12, { volume: 0.05, delay: 0 });
    this.playVoice(659.25, 0.16, { volume: 0.055, delay: 0.06 });
  }

  playMemoryOpen() {
    // Acorde de marimba / sino quente 16-bit
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) =>
      this.playVoice(n, 0.34, {
        type: 'triangle',
        harmonicGain: 0.25,
        volume: 0.055,
        delay: i * 0.065,
        cutoff: 3000,
      })
    );
  }

  playCapybara() {
    this.playVoice(410, 0.12, { type: 'sine', volume: 0.055, delay: 0 });
    this.playVoice(515, 0.16, { type: 'sine', volume: 0.05, delay: 0.09, vibrato: true });
  }

  playMonkey() {
    this.playVoice(660, 0.08, { type: 'triangle', volume: 0.05, delay: 0 });
    this.playVoice(880, 0.09, { type: 'triangle', volume: 0.055, delay: 0.07 });
    this.playVoice(740, 0.11, { type: 'triangle', volume: 0.048, delay: 0.14 });
  }

  playFanfare() {
    const chord = [392.0, 493.88, 587.33, 739.99, 783.99, 987.77];
    chord.forEach((n, i) =>
      this.playVoice(n, 0.6, {
        type: 'triangle',
        harmonicGain: 0.28,
        volume: 0.06,
        delay: i * 0.085,
        vibrato: i >= 4,
      })
    );
  }
}

export const sound = new SoundEngine16Bit();
