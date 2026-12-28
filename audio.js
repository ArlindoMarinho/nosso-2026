/**
 * audio.js — Trilha 16-Bit SNES pastoral estilo Stardew Valley via Web Audio API
 * Arranjo em valsa 3/4 (Mi Maior) inspirado em "La Perla" (ROSALÍA ft. Yahritza Y Su Esencia),
 * com flauta pastoral com vibrato, celesta/sinos suaves, violão/harpa dedilhado em valsa
 * e baixo acústico com linha cromática. 100% offline sem arquivos externos.
 */

const N = {
  E2: 82.41, Fs2: 92.50, G2: 98.00, Gs2: 103.83, A2: 110.00, B2: 123.47,
  Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61,
  Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, B3: 246.94,
  Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23,
  Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, B4: 493.88,
  Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, Fs5: 739.99, Gs5: 830.61,
};

// Acordes de valsa 3/4 para o dedilhado de harpa/violão (Mi Maior)
const CHORDS = {
  E:   [N.E4, N.Gs4, N.B4],
  Bp:  [N.Ds4, N.G4, N.B4],   // B+ (B7b13) característico de La Perla
  B7:  [N.Ds4, N.Fs4, N.A4],
  B:   [N.Ds4, N.Fs4, N.B4],
  Es:  [N.F4, N.Gs4, N.Cs4],  // C#+/E# (passagem cromática para F#m)
  Fsm: [N.Fs4, N.A4, N.Cs5],
  A:   [N.E4, N.A4, N.Cs5],
  Csm: [N.E4, N.Gs4, N.Cs5],
  E7:  [N.E4, N.Gs4, N.D4],
};

/**
 * Monta os 36 compassos em 3/4 (6 colcheias por compasso = 216 passos)
 * de "La Perla" em arranjo pastoral estilo Stardew Valley.
 * Cada compasso: { bass, chord, arp?, melody: [6 colcheias], bells?: [6 colcheias] }
 */
function buildLaPerlaScore() {
  const _ = 0;
  const bars = [
    // === INTRO (4 compassos: E | E/B | E | B+) ===
    { bass: N.E3,  chord: CHORDS.E,   melody: [_, _, _, _, _, _],               bells: [N.Gs4, _, N.B4, _, N.E5, _] },
    { bass: N.B2,  chord: CHORDS.E,   melody: [_, _, _, _, _, _],               bells: [N.B4, _, N.Gs4, _, N.E4, _] },
    { bass: N.E3,  chord: CHORDS.E,   melody: [_, _, _, _, N.Fs4, N.Gs4],       bells: [N.Gs4, _, N.B4, _, _, _] },
    { bass: N.B2,  chord: CHORDS.Bp,  melody: [N.G4, _, _, _, N.Fs4, N.Gs4],    bells: [N.B4, _, N.G4, _, _, _] },

    // === ESTROFE / VERSE (16 compassos) ===
    // "Hola / Ladrón de paz"
    { bass: N.E3,  chord: CHORDS.E,   melody: [N.Gs4, _, _, _, N.Fs4, N.Gs4] },
    { bass: N.B2,  chord: CHORDS.E,   melody: [N.Fs4, _, _, _, N.E4, N.Fs4] },
    { bass: N.E3,  chord: CHORDS.E,   melody: [N.Gs4, _, _, N.Fs4, N.Gs4, N.Fs4] },
    { bass: N.B2,  chord: CHORDS.Bp,  melody: [N.G4, _, _, _, N.Fs4, N.Gs4] },

    // "Campo de minas para mi sensibilidad"
    { bass: N.E3,  chord: CHORDS.E,   melody: [N.Gs4, N.Fs4, N.Gs4, N.Fs4, N.Gs4, N.Gs4] },
    { bass: N.F3,  chord: CHORDS.Es,  melody: [N.Gs4, N.Gs4, N.Gs4, N.Fs4, _, _] },
    { bass: N.Fs3, chord: CHORDS.Fsm, melody: [N.A4, _, _, N.A4, N.Gs4, N.Fs4] },
    { bass: N.Cs3, chord: CHORDS.Fsm, melody: [N.A4, _, _, _, _, N.Gs4] },

    // "Playboy, un campeón / Gasta el dinero que tiene y también el que no"
    // Linha de baixo cromática descendente: F#3 -> F3 -> E3 -> D#3
    { bass: N.Fs3, chord: CHORDS.Fsm, melody: [N.A4, _, N.Gs4, N.B4, N.Gs4, N.A4] },
    { bass: N.F3,  chord: CHORDS.Fsm, melody: [N.Gs4, N.A4, N.Gs4, N.A4, N.Gs4, N.Fs4] },
    { bass: N.E3,  chord: CHORDS.Fsm, melody: [N.A4, N.Gs4, N.A4, N.B4, N.B4, _] },
    { bass: N.Ds3, chord: CHORDS.B7,  melody: [N.Cs5, _, _, N.B4, N.A4, N.Gs4] },

    // Resolução da estrofe -> preparação para o refrão
    { bass: N.B2,  chord: CHORDS.E,   melody: [N.Gs4, _, _, N.Fs4, N.E4, N.Fs4] },
    { bass: N.Ds3, chord: CHORDS.Bp,  melody: [N.Fs4, _, _, N.Ds4, N.Fs4, N.B4] },
    { bass: N.E3,  chord: CHORDS.E,   melody: [N.Gs4, _, _, _, N.E4, N.Gs4],     bells: [N.E5, _, _, N.B4, _, _] },
    { bass: N.B2,  chord: CHORDS.E7,  melody: [N.B4, _, _, N.B4, N.B4, N.Cs5],   bells: [N.Gs4, _, _, _, _, _] },

    // === REFRÃO / CHORUS (16 compassos — com harpa arpejada e celesta) ===
    // "La decepción local / Rompecorazones nacional"
    { bass: N.A2,  chord: CHORDS.A,   arp: true, melody: [N.B4, N.B4, N.B4, N.Cs5, _, N.Cs5],     bells: [N.E5, _, _, N.E5, _, _] },
    { bass: N.E3,  chord: CHORDS.A,   arp: true, melody: [N.Cs5, N.B4, N.A4, _, _, N.B4],         bells: [N.Cs5, _, _, _, _, _] },
    { bass: N.B2,  chord: CHORDS.B,   arp: true, melody: [N.B4, N.B4, N.B4, N.Cs5, _, N.Cs5],     bells: [N.Ds5, _, _, N.Fs5, _, _] },
    { bass: N.Cs3, chord: CHORDS.Csm, arp: true, melody: [N.Cs5, N.B4, N.Gs4, _, _, N.B4],        bells: [N.E5, _, _, _, _, _] },

    // "Un terrorista emocional / El mayor desastre mundial"
    { bass: N.Gs2, chord: CHORDS.E,   arp: true, melody: [N.B4, N.Cs5, N.B4, N.B4, N.B4, N.Cs5],  bells: [N.E5, _, _, N.Gs5, _, _] },
    { bass: N.A2,  chord: CHORDS.A,   arp: true, melody: [N.Cs5, _, N.B4, N.A4, N.B4, N.Cs5],     bells: [N.E5, _, _, _, _, _] },
    { bass: N.B2,  chord: CHORDS.B,   arp: true, melody: [N.B4, N.Cs5, N.B4, N.Ds5, N.Cs5, N.B4], bells: [N.Fs5, _, _, N.Ds5, _, _] },
    { bass: N.Cs3, chord: CHORDS.Csm, arp: true, melody: [N.Gs4, _, _, _, _, _],                  bells: [N.E5, _, N.B4, _, N.Gs4, _] },

    // "Es una perla / Nadie se fía"
    { bass: N.Fs3, chord: CHORDS.Fsm, arp: true, melody: [N.Fs4, N.Fs4, N.Fs4, N.Gs4, _, N.B4],   bells: [N.Cs5, _, _, _, _, N.E5] },
    { bass: N.Cs3, chord: CHORDS.Fsm, arp: true, melody: [N.A4, _, _, _, _, _],                   bells: [N.Cs5, _, N.A4, _, _, _] },
    { bass: N.Gs2, chord: CHORDS.E,   arp: true, melody: [N.Fs4, N.Fs4, N.Fs4, N.Gs4, N.E4, N.B4],bells: [N.B4, _, _, _, _, N.E5] },
    { bass: N.E3,  chord: CHORDS.E,   arp: true, melody: [N.Gs4, _, _, _, _, _],                  bells: [N.B4, _, N.Gs4, _, _, _] },

    // "Es una perla / Una de mucho cuida'o"
    { bass: N.A2,  chord: CHORDS.A,   arp: true, melody: [N.Fs4, N.Fs4, N.Fs4, N.Gs4, _, N.B4],   bells: [N.Cs5, _, _, _, _, N.E5] },
    { bass: N.E3,  chord: CHORDS.A,   arp: true, melody: [N.A4, _, _, N.Gs4, N.Fs4, N.E4],        bells: [N.Cs5, _, _, _, _, _] },
    { bass: N.B2,  chord: CHORDS.B7,  arp: true, melody: [N.Fs4, N.Fs4, N.Fs4, N.Gs4, N.Ds4, N.Ds4], bells: [N.B4, _, _, N.A4, _, _] },
    { bass: N.E3,  chord: CHORDS.E,   arp: false, melody: [N.E4, _, _, _, _, _],                  bells: [N.Gs4, _, N.B4, _, N.E5, _] },
  ];

  // Expande cada compasso em 6 passos de colcheia
  const steps = [];
  for (const bar of bars) {
    for (let s = 0; s < 6; s++) {
      // Calcula duração da nota da melodia olhando pausas seguintes dentro do compasso
      let melDur = 0;
      if (bar.melody[s]) {
        let span = 1;
        while (s + span < 6 && !bar.melody[s + span]) span++;
        melDur = Math.min(span * 0.21 + 0.08, 0.95);
      }
      steps.push({
        beatInBar: s,
        bass: s === 0 ? bar.bass : 0,
        chord: bar.chord,
        arp: Boolean(bar.arp),
        melody: bar.melody[s] || 0,
        melDur,
        bell: bar.bells ? (bar.bells[s] || 0) : 0,
      });
    }
  }
  return steps;
}

class SoundEngine16Bit {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicPaused = false;
    this.musicRunning = false;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.score = buildLaPerlaScore();
  }

  setMusicPaused(paused) {
    this.musicPaused = Boolean(paused);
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
      harmonicMult = 2,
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
    osc2.frequency.setValueAtTime(freq * harmonicMult, now);
    g2.gain.setValueAtTime(harmonicGain, now);

    if (vibrato) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(5.2, now);
      lfoGain.gain.setValueAtTime(freq * 0.007, now);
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

  /**
   * Acorde dedilhado de violão/harpa 16-bit (leve atraso entre cordas como um rasgueado suave)
   */
  playWaltzChord(notes, volume = 0.018, duration = 0.30) {
    notes.forEach((n, idx) => {
      this.playVoice(n, duration, {
        type: 'triangle',
        harmonicType: 'sine',
        harmonicGain: 0.24,
        volume,
        delay: idx * 0.014,
        cutoff: 2300,
        attack: 0.007,
      });
    });
  }

  startMusic() {
    if (this.musicRunning) return;
    this.ensureContext();
    this.musicRunning = true;

    const STEP_MS = 210; // Valsa ~143 BPM (6 colcheias por compasso 3/4)

    const tick = () => {
      if (!this.musicRunning) return;
      if (!this.muted && !this.musicPaused && this.ctx && this.ctx.state === 'running') {
        const step = this.score[this.stepIndex % this.score.length];
        const s = step.beatInBar;

        // 1. Baixo acústico quente no tempo 1 da valsa
        if (step.bass) {
          this.playVoice(step.bass, 0.85, {
            type: 'sine',
            harmonicType: 'triangle',
            harmonicGain: 0.12,
            volume: 0.042,
            cutoff: 780,
            attack: 0.018,
          });
        }

        // 2. Acompanhamento de valsa 3/4 (violão/harpa): "TUM - pá - pá" ou arpejo fluido no refrão
        if (step.arp) {
          // Arpejo pastoral de harpa Stardew Valley nas 6 colcheias
          const arpOrder = [0, 1, 2, 1, 2, 1];
          const note = step.chord[arpOrder[s]];
          const isAccent = s === 2 || s === 4;
          this.playVoice(note, isAccent ? 0.36 : 0.26, {
            type: 'triangle',
            harmonicType: 'sine',
            harmonicGain: 0.26,
            volume: isAccent ? 0.022 : 0.015,
            cutoff: 2500,
            attack: 0.008,
          });
        } else if (s === 2 || s === 4) {
          // Batida de valsa suave nos tempos 2 e 3
          this.playWaltzChord(step.chord, s === 2 ? 0.017 : 0.013, 0.28);
        }

        // 3. Flauta pastoral com vibrato + eco sutil estilo SNES SPC700
        if (step.melody) {
          this.playVoice(step.melody, step.melDur, {
            type: 'sine',
            harmonicType: 'triangle',
            harmonicGain: 0.16,
            volume: 0.036,
            cutoff: 2000,
            attack: 0.028,
            vibrato: step.melDur >= 0.35,
          });
          // Eco suave (reverb 16-bit) em notas mais longas
          if (step.melDur >= 0.45) {
            this.playVoice(step.melody, step.melDur * 0.75, {
              type: 'sine',
              harmonicGain: 0.08,
              volume: 0.011,
              delay: 0.21,
              cutoff: 1400,
              attack: 0.03,
            });
          }
        }

        // 4. Celesta / sinos brilhantes de fazenda (intro e refrão)
        if (step.bell) {
          this.playVoice(step.bell, 0.55, {
            type: 'sine',
            harmonicType: 'sine',
            harmonicMult: 3,
            harmonicGain: 0.14,
            volume: 0.016,
            cutoff: 3200,
            attack: 0.006,
          });
        }

        this.stepIndex++;
      }
      this.musicTimer = window.setTimeout(tick, STEP_MS);
    };
    tick();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) {
      this.ensureContext();
      this.playVoice(N.B4, 0.14, { volume: 0.05 });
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
    this.playVoice(N.B4, 0.12, { volume: 0.05, delay: 0 });
    this.playVoice(N.E5, 0.16, { volume: 0.055, delay: 0.06 });
  }

  playMemoryOpen() {
    // Acorde de marimba / sino quente 16-bit em Mi Maior
    const notes = [N.E4, N.Gs4, N.B4, N.E5, N.Gs5];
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
    const chord = [N.E4, N.Gs4, N.B4, N.Ds5, N.E5, N.Gs5];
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

  /**
   * Som 16-bit de baú de tesouro abrindo: clique do fecho + ranger suave + harpa dourada mágica
   */
  playChestOpen() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // 1. Clique metálico do cadeado/fecho
    this.playVoice(520, 0.06, { type: 'square', harmonicGain: 0.15, volume: 0.045, delay: 0, cutoff: 2600, attack: 0.004 });
    this.playVoice(780, 0.07, { type: 'triangle', harmonicGain: 0.2, volume: 0.05, delay: 0.05, cutoff: 3000, attack: 0.004 });

    // 2. Ranger acolhedor da tampa de madeira
    this.playVoice(175, 0.18, { type: 'sawtooth', harmonicGain: 0.12, volume: 0.028, delay: 0.09, cutoff: 650, attack: 0.02 });
    this.playVoice(215, 0.20, { type: 'sawtooth', harmonicGain: 0.1, volume: 0.024, delay: 0.18, cutoff: 750, attack: 0.02 });

    // 3. Arpejo mágico dourado estilo Zelda / Stardew Valley
    const sparkle = [N.E4, N.Gs4, N.B4, N.Cs5, N.E5, N.Gs5, N.B4 * 2];
    sparkle.forEach((n, i) => {
      this.playVoice(n, 0.55 + i * 0.06, {
        type: 'triangle',
        harmonicType: 'sine',
        harmonicMult: 2,
        harmonicGain: 0.3,
        volume: 0.058,
        delay: 0.24 + i * 0.075,
        cutoff: 3800,
        vibrato: i >= 4,
      });
    });
  }

  /**
   * Barulhinho de ornitorrinco rindo/tagarelando estilo Perry o Ornitorrinco ("krrrrrr-krr!")
   * Síntese rítmica com pulsos curtos filtrados em banda média-baixa via Web Audio API.
   */
  playPlatypusChatter() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const baseTime = ctx.currentTime + 0.015;
    // Dois rajadões rápidos: um mais longo (9 cliques) + um curtinho final (4 cliques)
    const bursts = [
      { start: 0, count: 9, step: 0.046, startFreq: 255, endFreq: 175 },
      { start: 0.49, count: 4, step: 0.044, startFreq: 240, endFreq: 190 },
    ];

    for (const b of bursts) {
      for (let i = 0; i < b.count; i++) {
        const t = baseTime + b.start + i * b.step;
        const frac = b.count > 1 ? i / (b.count - 1) : 0;
        const freq = b.startFreq + (b.endFreq - b.startFreq) * frac + (Math.random() - 0.5) * 14;

        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(Math.max(90, freq * 0.72), t + 0.032);

        sub.type = 'triangle';
        sub.frequency.setValueAtTime(freq * 0.5, t);

        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(760 + (1 - frac) * 260, t);
        bp.Q.setValueAtTime(3.2, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.095, t + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);

        osc.connect(bp);
        sub.connect(bp);
        bp.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        sub.start(t);
        osc.stop(t + 0.04);
        sub.stop(t + 0.04);
      }
    }
  }
}

export const sound = new SoundEngine16Bit();
