/**
 * MOTOR DE AUDIO AMBIENTAL SINTETIZADO (Web Audio API)
 * ----------------------------------------------------
 * Genera una melodía suave estilo caja de música / piano K-drama
 * sin archivos externos ni riesgo de enlaces rotos.
 * También provee sonidos delicados para soplar la vela, atrapar
 * hojas de arce, sellar boletos y abrir el sobre.
 */
class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.loopTimer = null;
    this.step = 0;

    // Progresión melancólica-cálida en Re mayor / Si menor (vibra OST Goblin)
    this.sequence = [
      // Compás 1: Dmaj7 (D4, F#4, A4, C#5, A4, F#4)
      { freq: 293.66, bass: 146.83, dur: 2.2 },
      { freq: 369.99, bass: null, dur: 1.6 },
      { freq: 440.00, bass: null, dur: 1.8 },
      { freq: 554.37, bass: null, dur: 2.4 },
      { freq: 493.88, bass: null, dur: 1.6 },
      { freq: 440.00, bass: null, dur: 1.8 },
      // Compás 2: Bm7 (B3, D4, F#4, A4, F#4, D4)
      { freq: 246.94, bass: 123.47, dur: 2.4 },
      { freq: 369.99, bass: null, dur: 1.6 },
      { freq: 440.00, bass: null, dur: 1.8 },
      { freq: 587.33, bass: null, dur: 2.5 },
      { freq: 554.37, bass: null, dur: 1.6 },
      { freq: 440.00, bass: null, dur: 1.8 },
      // Compás 3: Gmaj7 (G3, B3, D4, F#4, A4, F#4)
      { freq: 392.00, bass: 98.00, dur: 2.4 },
      { freq: 493.88, bass: null, dur: 1.6 },
      { freq: 587.33, bass: null, dur: 1.9 },
      { freq: 739.99, bass: null, dur: 2.6 },
      { freq: 659.25, bass: null, dur: 1.6 },
      { freq: 587.33, bass: null, dur: 1.8 },
      // Compás 4: A6 / Asus4 -> A (A3, C#4, E4, A4)
      { freq: 440.00, bass: 110.00, dur: 2.4 },
      { freq: 493.88, bass: null, dur: 1.7 },
      { freq: 554.37, bass: null, dur: 2.0 },
      { freq: 659.25, bass: null, dur: 2.6 },
      { freq: 554.37, bass: null, dur: 1.7 },
      { freq: 440.00, bass: null, dur: 2.2 }
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.24;

      // Filtro suave pasa-bajos para dar calidez de piano de fieltro
      this.warmFilter = this.ctx.createBiquadFilter();
      this.warmFilter.type = "lowpass";
      this.warmFilter.frequency.value = 2100;
      this.warmFilter.Q.value = 0.7;

      this.warmFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  playTone(freq, duration = 1.8, volume = 0.14, type = "sine", delay = 0) {
    if (!this.ensureContext() || this.isMuted) return;
    const now = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Armónico dulce de caja de música / piano
    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(volume * 0.16, now);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.75);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.warmFilter);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  startAmbient() {
    if (!this.ensureContext()) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.isMuted = false;
    this.scheduleNextNote();
  }

  scheduleNextNote() {
    if (!this.isPlaying) return;
    const note = this.sequence[this.step % this.sequence.length];
    if (!this.isMuted) {
      this.playTone(note.freq, note.dur, 0.13, "sine", 0);
      if (note.bass) {
        this.playTone(note.bass, note.dur * 1.4, 0.09, "triangle", 0);
      }
    }
    this.step++;
    // Ritmo pausado y soñador (~760ms entre notas)
    const interval = note.bass ? 860 : 720;
    this.loopTimer = setTimeout(() => this.scheduleNextNote(), interval);
  }

  toggleMute() {
    if (!this.isPlaying) {
      this.startAmbient();
      return true; // now playing
    }
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0.0001 : 0.24, now + 0.35);
    }
    return !this.isMuted;
  }

  // Efecto mágico al soplar la vela
  playCandleBlow() {
    if (!this.ensureContext() || this.isMuted) return;
    const chimeNotes = [587.33, 739.99, 880.00, 1174.66];
    chimeNotes.forEach((f, idx) => {
      this.playTone(f, 2.0, 0.11, "sine", idx * 0.11);
    });
  }

  // Efecto delicado al atrapar una hoja de arce
  playLeafCatch() {
    if (!this.ensureContext() || this.isMuted) return;
    this.playTone(659.25, 1.2, 0.1, "sine", 0);
    this.playTone(880.00, 1.5, 0.09, "sine", 0.09);
  }

  // Efecto sutil de sello vintage
  playStamp() {
    if (!this.ensureContext() || this.isMuted) return;
    this.playTone(329.63, 0.35, 0.09, "triangle", 0);
    this.playTone(493.88, 0.9, 0.08, "sine", 0.06);
  }

  // Efecto cálido al abrir el sobre lacrado
  playEnvelopeOpen() {
    if (!this.ensureContext() || this.isMuted) return;
    [440.00, 554.37, 659.25, 880.00].forEach((f, i) => {
      this.playTone(f, 1.9, 0.1, "sine", i * 0.1);
    });
  }

  // Efecto brillante al tocar el relicario de girasoles
  playSunflowerBloom() {
    if (!this.ensureContext() || this.isMuted) return;
    const notes = [587.33, 659.25, 739.99, 880.00, 987.77];
    const pick = notes[Math.floor(Math.random() * notes.length)];
    this.playTone(pick, 1.3, 0.09, "sine", 0);
  }
}

window.ambientAudio = new AmbientAudioEngine();
