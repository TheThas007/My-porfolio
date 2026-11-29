"use client";

/**
 * Procedural Web Audio API Sound Engine — BMW M5 Competition (300 km/h, 8-Speed V8)
 * - Unlimited continuous looping V8 engine + turbo whine (never times out)
 * - 8-speed RPM sweeps (1,500 – 7,500 RPM) + upshift turbo blow-off ("pssh")
 * - Loud gun-like exhaust backfire crackles, pops & bangs ("vedikira" sound)
 * - Continuous modulated drift tire screech
 * - Blue-hour evening breeze, crickets, spatial birds/dogs, footsteps, door chime, horn
 */
class DriveAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  // Continuous V8 engine + turbo layer
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private turboOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private turboGain: GainNode | null = null;

  // Continuous drift tire screech layer
  private screechFilter: BiquadFilterNode | null = null;
  private screechGain: GainNode | null = null;
  private screechOsc: OscillatorNode | null = null;
  private screechOscGain: GainNode | null = null;

  // Evening ambience layer
  private ambienceGain: GainNode | null = null;

  // Natural chill coastal background music layer (toggleable independently)
  private musicGain: GainNode | null = null;
  private musicMuted = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private noiseBuffer: AudioBuffer | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private suspended = false;
  private initialized = false;
  private engineDuckFactor = 1.0;
  private lastBrakeTime = 0;
  private lastBackfireTime = 0;
  private lastBarkTime = 0;
  private lastTrumpetTime = 0;
  private lastChirpTime = 0;
  private lastCricketTime = 0;

  private createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.06 * white) / 1.06;
      lastOut = data[i];
      data[i] *= 2.5;
    }
    return buffer;
  }

  private createWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public unlock(): void {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted || this.suspended ? 0 : 0.78;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx);
      this.whiteNoiseBuffer = this.createWhiteNoiseBuffer(this.ctx);
      this.setupContinuousLayers();
      this.initialized = true;
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }

  private setupContinuousLayers(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.whiteNoiseBuffer) return;

    // 1. Unlimited Continuous Twin-Turbo V8 M5 Competition Engine
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = "lowpass";
    this.engineFilter.frequency.value = 210;
    this.engineFilter.Q.value = 3.4;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;

    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = "sawtooth";
    this.engineOsc1.frequency.value = 38;

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = "sawtooth";
    this.engineOsc2.frequency.value = 57;

    const osc2SubGain = this.ctx.createGain();
    osc2SubGain.gain.value = 0.68;

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(osc2SubGain);
    osc2SubGain.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc1.start();
    this.engineOsc2.start();

    // Subtle Twin-Turbo Spool Whine (rises at high RPM under throttle)
    this.turboOsc = this.ctx.createOscillator();
    this.turboOsc.type = "sine";
    this.turboOsc.frequency.value = 1400;
    this.turboGain = this.ctx.createGain();
    this.turboGain.gain.value = 0.0;
    this.turboOsc.connect(this.turboGain);
    this.turboGain.connect(this.masterGain);
    this.turboOsc.start();

    // 2. Continuous Modulated Drift Tire Screech (never cuts off mid-drift)
    const screechSrc = this.ctx.createBufferSource();
    screechSrc.buffer = this.whiteNoiseBuffer;
    screechSrc.loop = true;

    this.screechFilter = this.ctx.createBiquadFilter();
    this.screechFilter.type = "bandpass";
    this.screechFilter.frequency.value = 1120;
    this.screechFilter.Q.value = 6.5;

    this.screechGain = this.ctx.createGain();
    this.screechGain.gain.value = 0.0;

    screechSrc.connect(this.screechFilter);
    this.screechFilter.connect(this.screechGain);
    this.screechGain.connect(this.masterGain);
    screechSrc.start();

    // Subtle tonal tire-squeal layer synced to drift slip
    this.screechOsc = this.ctx.createOscillator();
    this.screechOsc.type = "triangle";
    this.screechOsc.frequency.value = 980;
    this.screechOscGain = this.ctx.createGain();
    this.screechOscGain.gain.value = 0.0;
    this.screechOsc.connect(this.screechOscGain);
    this.screechOscGain.connect(this.masterGain);
    this.screechOsc.start();

    // 3. Blue-Hour Evening Breeze Ambience
    const breeze = this.ctx.createBufferSource();
    breeze.buffer = this.noiseBuffer;
    breeze.loop = true;

    const breezeFilter = this.ctx.createBiquadFilter();
    breezeFilter.type = "bandpass";
    breezeFilter.frequency.value = 280;
    breezeFilter.Q.value = 0.7;

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0.028;

    breeze.connect(breezeFilter);
    breezeFilter.connect(this.ambienceGain);
    this.ambienceGain.connect(this.masterGain);
    breeze.start();

    // 4. Natural Chill Coastal Background Music Bus
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicMuted ? 0 : 0.24;
    this.musicGain.connect(this.masterGain);
    this.startBackgroundMusicLoop();
  }

  private startBackgroundMusicLoop(): void {
    if (typeof window === "undefined" || this.musicTimer !== null) return;

    // 84 BPM chill coastal progression: Cmaj9 -> Am9 -> Fmaj9 -> G6/9 (16 eighth-note steps per chord)
    const chords: { root: number; notes: number[]; melody: number[] }[] = [
      { root: 130.81, notes: [261.63, 329.63, 392.0, 493.88, 587.33], melody: [523.25, 587.33, 659.25, 783.99] },
      { root: 110.0, notes: [220.0, 261.63, 329.63, 392.0, 493.88], melody: [493.88, 523.25, 659.25, 587.33] },
      { root: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0], melody: [440.0, 523.25, 659.25, 587.33] },
      { root: 98.0, notes: [196.0, 246.94, 293.66, 329.63, 440.0], melody: [587.33, 523.25, 493.88, 392.0] },
    ];

    const stepMs = 357; // ~84 BPM eighth notes (relaxed coastal cruise)
    this.musicTimer = window.setInterval(() => {
      if (
        !this.ctx ||
        !this.musicGain ||
        !this.noiseBuffer ||
        this.muted ||
        this.musicMuted ||
        this.suspended ||
        this.ctx.state !== "running"
      ) {
        return;
      }

      const now = this.ctx.currentTime + 0.02;
      const stepInBar = this.musicStep % 8;
      const chordIdx = Math.floor(this.musicStep / 8) % chords.length;
      const chord = chords[chordIdx];

      // 1. Warm Rhodes / Acoustic-Electric Chord Pad on beat 1 (soft arpeggiated strum)
      if (stepInBar === 0) {
        chord.notes.forEach((freq, idx) => {
          if (!this.ctx || !this.musicGain) return;
          const t0 = now + idx * 0.045;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();

          osc.type = idx === 0 ? "sine" : "triangle";
          osc.frequency.value = freq;

          filter.type = "lowpass";
          filter.frequency.setValueAtTime(1150, t0);
          filter.frequency.exponentialRampToValueAtTime(520, t0 + 2.4);

          gain.gain.setValueAtTime(0.0005, t0);
          gain.gain.linearRampToValueAtTime(0.062, t0 + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 2.65);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.musicGain);
          osc.start(t0);
          osc.stop(t0 + 2.75);
        });
      }

      // 2. Warm Deep Sub-Bass on beats 1 & 3.5
      if (stepInBar === 0 || stepInBar === 5) {
        const bass = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bass.type = "sine";
        bass.frequency.value = chord.root;
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.14, now + 0.04);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + (stepInBar === 0 ? 1.5 : 0.9));
        bass.connect(bGain);
        bGain.connect(this.musicGain);
        bass.start(now);
        bass.stop(now + 1.55);
      }

      // 3. Natural Acoustic Kalimba / Plucked Melody (gentle breathing rhythm)
      if (stepInBar === 2 || stepInBar === 4 || stepInBar === 7) {
        const melFreq =
          chord.melody[(this.musicStep + chordIdx) % chord.melody.length];
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.value = melFreq;
        overtone.type = "triangle";
        overtone.frequency.value = melFreq * 2;

        const overGain = this.ctx.createGain();
        overGain.gain.value = 0.14;

        gain.gain.setValueAtTime(0.0008, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.72);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        overtone.start(now);
        osc.stop(now + 0.75);
        overtone.stop(now + 0.75);
      }

      // 4. Soft Muted Kick (beats 1 & 4.5)
      if (stepInBar === 0 || stepInBar === 5) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = "sine";
        kick.frequency.setValueAtTime(105, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        kGain.gain.setValueAtTime(0.13, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        kick.connect(kGain);
        kGain.connect(this.musicGain);
        kick.start(now);
        kick.stop(now + 0.18);
      }

      // 5. Airy Brushed Shaker / Soft Hi-Hat on off-beats
      if (stepInBar % 2 === 1) {
        const hat = this.ctx.createBufferSource();
        hat.buffer = this.noiseBuffer;
        const hFilter = this.ctx.createBiquadFilter();
        hFilter.type = "highpass";
        hFilter.frequency.value = 5400;
        const hGain = this.ctx.createGain();
        hGain.gain.setValueAtTime(0.0005, now);
        hGain.gain.linearRampToValueAtTime(0.022, now + 0.006);
        hGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.065);
        hat.connect(hFilter);
        hFilter.connect(hGain);
        hGain.connect(this.musicGain);
        hat.start(now, Math.random() * 1.0, 0.08);
      }

      this.musicStep = (this.musicStep + 1) % 32;
    }, stepMs);
  }

  public setMusicMuted(muted: boolean): void {
    this.musicMuted = muted;
    this.applyMusicGain();
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  private applyMusicGain(): void {
    if (!this.ctx || !this.musicGain) return;
    const target = this.musicMuted ? 0 : 0.24 * this.engineDuckFactor;
    this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyMasterGain();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setSuspended(suspended: boolean): void {
    this.suspended = suspended;
    this.applyMasterGain();
  }

  public isUnlocked(): boolean {
    return this.initialized && !this.suspended;
  }

  /** Duck car engine & background music smoothly (e.g. 0.45) when passing the welcome billboard */
  public setEngineDucking(factor: number): void {
    this.engineDuckFactor = Math.max(0.25, Math.min(1.0, factor));
    this.applyMusicGain();
  }

  private applyMasterGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.muted || this.suspended ? 0 : 0.78;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  /**
   * Continuous V8 engine synth driven by RPM (0..1) and Speed Mode (50 km/h City Cruise vs 300 km/h Sport+).
   */
  public updateEngine(
    rpmNorm: number,
    throttle: boolean,
    isDriving: boolean,
    cityMode = false
  ): void {
    if (
      !this.initialized ||
      !this.ctx ||
      !this.engineOsc1 ||
      !this.engineOsc2 ||
      !this.engineFilter ||
      !this.engineGain ||
      !this.turboOsc ||
      !this.turboGain
    ) {
      return;
    }

    if (this.ctx.state === "suspended" && !this.suspended) {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    if (!isDriving) {
      this.engineGain.gain.setTargetAtTime(0.0, now, 0.14);
      this.turboGain.gain.setTargetAtTime(0.0, now, 0.14);
      return;
    }

    const r = Math.max(0, Math.min(1.08, rpmNorm));
    // City Cruise (50 km/h): calm, deep, refined V8 purr; Sport+ (300 km/h): roaring twin-turbo V8
    const freqSpan = cityMode ? 52 : 126;
    const filterSpan = cityMode ? 360 : 1050;
    const gainScale = cityMode ? 0.65 : 1.0;

    const baseFreq = 36 + r * freqSpan + (throttle ? (cityMode ? 5 : 10) : 0);
    const filterCutoff = 175 + r * filterSpan + (throttle ? (cityMode ? 70 : 220) : 0);
    const targetGain = (0.046 + r * 0.082 + (throttle ? 0.024 : 0)) * gainScale * this.engineDuckFactor;

    this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.045);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.495, now, 0.045);
    this.engineFilter.frequency.setTargetAtTime(filterCutoff, now, 0.05);
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.05);

    const turboFreq = 1350 + r * 2400;
    const turboVol = !cityMode && throttle && r > 0.35 ? (r - 0.35) * 0.022 : 0.0;
    this.turboOsc.frequency.setTargetAtTime(turboFreq, now, 0.08);
    this.turboGain.gain.setTargetAtTime(turboVol, now, 0.08);
  }

  public playFuelNozzleClick(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    for (const [delay, freq] of [[0, 1250], [0.07, 820]] as const) {
      const t0 = now + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.045);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.05);
    }
  }

  public playFuelFlowPulse(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || !this.noiseBuffer || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 540 + Math.random() * 180;
    filter.Q.value = 2.4;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 0.6, 0.26);
  }

  public playFuelEmptySputter(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t0 = now + i * 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(52 - i * 6, t0);
      osc.frequency.exponentialRampToValueAtTime(24, t0 + 0.12);
      gain.gain.setValueAtTime(0.08, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.13);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.14);
    }
  }

  public playWelcomeDrinkClink(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    // Crisp crystal glass clink + warm hospitality triad
    const clink = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    clink.type = "sine";
    clink.frequency.setValueAtTime(2640, now);
    clink.frequency.exponentialRampToValueAtTime(2180, now + 0.18);
    cGain.gain.setValueAtTime(0.09, now);
    cGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
    clink.connect(cGain);
    cGain.connect(this.masterGain);
    clink.start(now);
    clink.stop(now + 0.24);

    for (const [idx, freq] of [523.25, 659.25, 783.99].entries()) {
      const t0 = now + 0.08 + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.075, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.6);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.62);
    }
  }

  public playGateOpenMotor(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(75, now);
    osc.frequency.linearRampToValueAtTime(112, now + 0.5);
    osc.frequency.linearRampToValueAtTime(84, now + 1.5);
    filter.type = "lowpass";
    filter.frequency.value = 260;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.15);
    gain.gain.setValueAtTime(0.05, now + 1.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.65);
  }

  /**
   * Continuous drift tire screech proportional to slipIntensity (0..1).
   */
  public updateDriftScreech(slipIntensity: number): void {
    if (
      !this.initialized ||
      !this.ctx ||
      !this.screechGain ||
      !this.screechFilter ||
      !this.screechOsc ||
      !this.screechOscGain
    ) {
      return;
    }
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, slipIntensity));
    if (clamped < 0.05 || this.muted || this.suspended) {
      this.screechGain.gain.setTargetAtTime(0.0, now, 0.06);
      this.screechOscGain.gain.setTargetAtTime(0.0, now, 0.06);
      return;
    }

    const wobble = Math.sin(now * 24) * 75;
    this.screechFilter.frequency.setTargetAtTime(1060 + clamped * 340 + wobble, now, 0.04);
    this.screechGain.gain.setTargetAtTime(clamped * 0.14, now, 0.05);

    this.screechOsc.frequency.setTargetAtTime(860 + clamped * 260 + wobble * 0.6, now, 0.04);
    this.screechOscGain.gain.setTargetAtTime(clamped * 0.024, now, 0.05);
  }

  /**
   * Pneumatic turbo blow-off "pssh" on gear upshifts.
   */
  public playTurboBlowOff(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || !this.whiteNoiseBuffer || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(1350, now + 0.17);
    filter.Q.value = 2.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 0.5, 0.2);
  }

  /**
   * Loud, punchy gun-like exhaust backfire crackles, pops & bangs ("vedikira" sound).
   */
  public playExhaustBackfire(burstCount = 2): void {
    if (!this.initialized || !this.ctx || !this.masterGain || !this.whiteNoiseBuffer || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    if (now - this.lastBackfireTime < 0.16) return;
    this.lastBackfireTime = now;

    for (let i = 0; i < burstCount; i++) {
      const t0 = now + i * (0.068 + Math.random() * 0.045);

      // 1. Sharp gun-crack white-noise transient
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.whiteNoiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(920 + Math.random() * 680, t0);
      bp.Q.value = 1.1;

      const nGain = this.ctx.createGain();
      const peak = 0.24 + Math.random() * 0.10;
      nGain.gain.setValueAtTime(0.001, t0);
      nGain.gain.linearRampToValueAtTime(peak, t0 + 0.005);
      nGain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.095);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(t0, Math.random() * 0.8, 0.12);

      // 2. Heavy low-end exhaust cannon thump
      const boom = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      boom.type = "triangle";
      boom.frequency.setValueAtTime(165 + Math.random() * 45, t0);
      boom.frequency.exponentialRampToValueAtTime(34, t0 + 0.09);

      bGain.gain.setValueAtTime(0.001, t0);
      bGain.gain.linearRampToValueAtTime(0.22, t0 + 0.006);
      bGain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.105);

      boom.connect(bGain);
      bGain.connect(this.masterGain);
      boom.start(t0);
      boom.stop(t0 + 0.11);
    }
  }

  public tickEveningCrickets(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    if (now - this.lastCricketTime < 3.8 + Math.random() * 4.0) return;
    this.lastCricketTime = now;

    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 4150 + (i % 2) * 120;
      const t0 = now + i * 0.065;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.007, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.055);
    }
  }

  public playBrakeScreech(intensity: number): void {
    if (!this.initialized || !this.ctx || !this.masterGain || !this.noiseBuffer || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    if (now - this.lastBrakeTime < 0.32) return;
    this.lastBrakeTime = now;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1180, now);
    filter.frequency.exponentialRampToValueAtTime(660, now + 0.24);
    filter.Q.value = 3.5;

    const gain = this.ctx.createGain();
    const vol = Math.min(0.11, 0.035 + intensity * 0.07);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.28);
  }

  public playCarDoor(opening: boolean): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(opening ? 135 : 105, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);

    const click = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    click.type = "square";
    click.frequency.setValueAtTime(opening ? 880 : 620, now + 0.03);
    clickGain.gain.setValueAtTime(0.035, now + 0.03);
    clickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    click.connect(clickGain);
    clickGain.connect(this.masterGain);
    click.start(now + 0.03);
    click.stop(now + 0.08);
  }

  public playEngineStart(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;

    // Aggressive V8 cold-start bark
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(34, now);
    osc.frequency.linearRampToValueAtTime(112, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.52);

    filter.type = "lowpass";
    filter.frequency.value = 460;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.56);
  }

  public playHorn(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;

    const pulses = [0, 0.22];
    for (const offset of pulses) {
      const t0 = now + offset;
      for (const freq of [400, 500]) {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.value = freq;
        filter.type = "lowpass";
        filter.frequency.value = 1400;
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.07, t0 + 0.015);
        gain.gain.setValueAtTime(0.065, t0 + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.16);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.17);
      }
    }
  }

  public playFootstep(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || !this.noiseBuffer || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 720 + Math.random() * 240;
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 0.8, 0.09);
  }

  public playDoorChime(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;

    const notes = [
      { freq: 523.25, delay: 0 },
      { freq: 783.99, delay: 0.12 },
    ];
    for (const n of notes) {
      const t0 = now + n.delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = n.freq;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.58);
    }
  }

  public playCityWelcomeChime(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    const notes = [392.0, 493.88, 587.33];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t0 = now + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.06, t0 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.75);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.78);
    });
  }

  public playBirdChirp(proximity = 0.6): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    if (now - this.lastChirpTime < 3.2) return;
    this.lastChirpTime = now;

    const vol = Math.max(0.012, Math.min(0.055, proximity * 0.05));
    for (let i = 0; i < 2; i++) {
      const t0 = now + i * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(2450 + i * 220, t0);
      osc.frequency.exponentialRampToValueAtTime(3600 + i * 180, t0 + 0.05);
      osc.frequency.exponentialRampToValueAtTime(2700, t0 + 0.09);
      gain.gain.setValueAtTime(0.0008, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.095);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.1);
    }
  }

  public playDogBark(proximity = 0.7): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    if (now - this.lastBarkTime < 5.0) return;
    this.lastBarkTime = now;

    const vol = Math.max(0.02, Math.min(0.08, proximity * 0.08));
    for (let i = 0; i < 2; i++) {
      const t0 = now + i * 0.18;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(290, t0);
      osc.frequency.exponentialRampToValueAtTime(430, t0 + 0.045);
      osc.frequency.exponentialRampToValueAtTime(210, t0 + 0.12);
      filter.type = "bandpass";
      filter.frequency.value = 560;
      filter.Q.value = 1.4;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.13);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.14);
    }
  }

  public playElephantTrumpet(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;
    if (now - this.lastTrumpetTime < 7.0) return;
    this.lastTrumpetTime = now;

    // Brassy Sri Lankan elephant trumpet sweep (two detuned sawtooth oscillators + formant filter)
    for (const detune of [-8, 8]) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.detune.value = detune;
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(590, now + 0.24);
      osc.frequency.setValueAtTime(540, now + 0.55);
      osc.frequency.exponentialRampToValueAtTime(310, now + 1.05);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(1650, now + 0.3);
      filter.Q.value = 3.2;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.12);
      gain.gain.setValueAtTime(0.075, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.12);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.15);
    }
  }

  public playCrashImpact(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || !this.whiteNoiseBuffer || this.muted || this.suspended) return;
    const now = this.ctx.currentTime;

    // Heavy metallic car smash noise burst
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.whiteNoiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.55);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now, 0, 0.6);

    // Deep sub-bass impact thud
    const sub = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.42);
    sGain.gain.setValueAtTime(0.36, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    sub.connect(sGain);
    sGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.48);
  }
}

export const driveAudio = new DriveAudioEngine();
