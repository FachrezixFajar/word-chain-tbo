/* =====================================================================
 * audio/bgm.js — BGM Instrumental Bawaan (Web Audio API — 100% Offline)
 * ===================================================================== */
(function (global) {
  "use strict";

  const WordChain = (global.WordChain = global.WordChain || {});

  const synthEngine = {
    ctx: null,
    masterGain: null,
    timerId: null,
    step: 0,
    active: false,

    // Progresi akor santai (Cmaj7 -> Am7 -> Fmaj7 -> G6)
    chords: [
      [261.63, 329.63, 392.00, 493.88],
      [220.00, 261.63, 329.63, 392.00],
      [174.61, 220.00, 261.63, 329.63],
      [196.00, 246.94, 293.66, 329.63]
    ],
    melody: [
      523.25, 659.25, 587.33, 493.88,
      523.25, 0,      440.00, 392.00,
      440.00, 523.25, 659.25, 587.33,
      523.25, 493.88, 392.00, 0
    ],

    ensureContext(volume) {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = volume * 0.28;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return true;
    },

    setVolume(volume) {
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(volume * 0.28, this.ctx.currentTime, 0.05);
      }
    },

    playTone(freq, duration, type, peakGain, startOffset = 0) {
      if (!this.ctx || !this.masterGain || !freq) return;
      const now = this.ctx.currentTime + startOffset;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1150, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(peakGain, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.03);
    },

    tick() {
      if (!this.active) return;
      const stepIndex = this.step % 16;

      if (stepIndex % 4 === 0) {
        const chord = this.chords[(stepIndex / 4) % this.chords.length];
        chord.forEach((freq) => this.playTone(freq, 1.85, "triangle", 0.14));
      }

      const note = this.melody[stepIndex];
      if (note > 0) {
        this.playTone(note, 0.45, "sine", 0.26);
      }

      this.step += 1;
    },

    start(volume) {
      if (this.active) return true;
      if (!this.ensureContext(volume)) return false;
      this.active = true;
      this.setVolume(volume);
      this.tick();
      this.timerId = setInterval(() => this.tick(), 460);
      return true;
    },

    stop() {
      this.active = false;
      if (this.timerId !== null) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }
  };

  WordChain.synthEngine = synthEngine;
  WordChain.musicState = {
    isPlaying: false,
    userMuted: false,
    volume: 0.55
  };
})(window);
