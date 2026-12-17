// Procedural Web Audio API Tokyo Spring Ambient Soundscape
// Uses the Japanese Hirajoshi pentatonic scale with soft chime tones and warm harmonic pad.

class TokyoAmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padOsc1: OscillatorNode | null = null;
  private padOsc2: OscillatorNode | null = null;
  private noteTimer: number | null = null;
  private isPlaying = false;

  // Hirajoshi scale frequencies (D4, E4, F4, A4, Bb4, D5, E5, A5)
  private scale = [293.66, 329.63, 349.23, 440.0, 466.16, 587.33, 659.25, 880.0];

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start(): void {
    if (this.isPlaying) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.22, now + 1.8);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Gentle low-pass warm filter for lo-fi Tokyo dusk ambiance
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(0.7, now);

    // Subtle stereo-feel delay loop
    const delay = ctx.createDelay(2.0);
    delay.delayTime.setValueAtTime(0.48, now);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.32, now);

    filter.connect(master);
    filter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(master);

    // Warm ambient drone pad (D3 + A3 soft sine/triangle)
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.09, now);
    padGain.connect(filter);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(146.83, now); // D3
    osc1.connect(padGain);
    osc1.start(now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(220.0, now); // A3
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.35, now);
    osc2.connect(osc2Gain);
    osc2Gain.connect(padGain);
    osc2.start(now);

    this.padOsc1 = osc1;
    this.padOsc2 = osc2;
    this.isPlaying = true;

    const triggerChime = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const freq = this.scale[Math.floor(Math.random() * this.scale.length)];

      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.14, t + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);

      osc.connect(env);
      env.connect(filter);

      osc.start(t);
      osc.stop(t + 3.5);

      const nextMs = 1500 + Math.random() * 2300;
      this.noteTimer = window.setTimeout(triggerChime, nextMs);
    };

    this.noteTimer = window.setTimeout(triggerChime, 350);
  }

  public stop(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.noteTimer !== null) {
      clearTimeout(this.noteTimer);
      this.noteTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      } catch {
        // Ignore ramp errors if audio context already suspended
      }
    }

    const osc1 = this.padOsc1;
    const osc2 = this.padOsc2;
    this.padOsc1 = null;
    this.padOsc2 = null;

    window.setTimeout(() => {
      try {
        osc1?.stop();
        osc2?.stop();
        osc1?.disconnect();
        osc2?.disconnect();
      } catch {
        // Already stopped
      }
    }, 550);
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const ambientAudio = new TokyoAmbientAudioEngine();
