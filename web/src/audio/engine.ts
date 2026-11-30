/**
 * Sound is synthesized live and driven by the same numbers as the image. No audio files.
 *
 * The voice of the piece is white noise: static, the sound of a signal with nobody in it.
 * It never fully stops (a faint floor of static is always there) and it swells with the data.
 * Underneath sits the weight: the unease should come from depth, never from irritation.
 *  - noise:  white noise, the main layer; it opens up (brighter) as scenes ask for more
 *  - sub:    a sub-bass drone with a tritone hidden inside it (the interval that never resolves)
 *  - tone:   a quiet low cluster a semitone apart, far behind the static
 *  - impact: a slow, deep body hit with a long tail
 *  - heart:  a slow heartbeat for the moments of waiting
 * Everything runs into a large dark reverb and then a limiter, so it can be played loud.
 *
 * Scenes describe intent in the same units as before (level 0..1, a frequency); this engine
 * decides how dark that becomes. Browsers only allow sound after a click, so it starts from
 * the entry button.
 */
export class AudioEngine {
  enabled = false;
  private ac: AudioContext | null = null;
  private master!: GainNode;
  private bus!: GainNode;
  private subOsc!: [OscillatorNode, OscillatorNode, OscillatorNode];
  private subGain!: GainNode;
  private noiseGain!: GainNode;
  private noiseFilter!: BiquadFilterNode;
  private toneOsc!: [OscillatorNode, OscillatorNode];
  private toneGain!: GainNode;
  private noiseBuffer!: AudioBuffer;
  private breathBase!: GainNode;
  private breathDepth!: GainNode;
  private heartTimer = 0;
  private heartBpm = 0;

  /** Must be called from a user gesture. */
  start() {
    if (!this.ac) this.build();
    void this.ac!.resume();
    this.setEnabled(true);
  }

  setEnabled(on: boolean) {
    this.enabled = on && !!this.ac;
    if (this.ac) this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ac.currentTime, 0.05);
  }

  /** Continuous sub-bass drone. level 0..1, freq in Hz (30–60 is felt more than heard). */
  sub(level: number, freq = 41) {
    if (!this.ac) return;
    const t = this.ac.currentTime, f = clamp(freq, 28, 70);
    this.subGain.gain.setTargetAtTime(clamp(level, 0, 1.2) * 0.85, t, 0.25);
    this.subOsc[0].frequency.setTargetAtTime(f, t, 0.3);
    this.subOsc[1].frequency.setTargetAtTime(f * 1.007, t, 0.3);      // a slow swell, like breathing
    this.subOsc[2].frequency.setTargetAtTime(f * 2 * Math.SQRT2, t, 0.3); // octave + tritone: something is wrong
  }

  /**
   * Continuous white noise, the main layer. level 0..1; a higher `cutoff` opens it up. Even at
   * level 0 a faint floor of static stays (NOISE_FLOOR), so "silence" here is an empty channel.
   * The top end is rolled off so that it is a wall of static, not a hiss that hurts.
   */
  noise(level: number, cutoff = 1800) {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    this.noiseGain.gain.setTargetAtTime(NOISE_FLOOR + clamp(level, 0, 1.5) * 0.34, t, 0.12);
    this.noiseFilter.frequency.setTargetAtTime(clamp(2200 + cutoff * 1.6, 2200, 9000), t, 0.2);
  }

  /**
   * Continuous dissonant cluster. Scenes pass any frequency (they think in "higher = more tense");
   * it is folded into 55–220 Hz, and a second voice sits a semitone above so the two beat.
   */
  tone(level: number, freq = 8000) {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    const f = 55 * Math.pow(2, clamp(Math.log2(Math.max(40, freq) / 40) / 4.2, 0, 2));
    this.toneGain.gain.setTargetAtTime(clamp(level, 0, 0.3) * 0.6, t, 0.2);
    this.toneOsc[0].frequency.setTargetAtTime(f, t, 0.25);
    this.toneOsc[1].frequency.setTargetAtTime(f * 1.0595, t, 0.25);
  }

  /** Slow breathing somewhere in the dark: air that rises and falls about 13 times a minute. level 0..1. */
  breath(level: number) {
    if (!this.ac) return;
    const t = this.ac.currentTime, v = clamp(level, 0, 1) * 0.9;
    this.breathBase.gain.setTargetAtTime(v, t, 0.6);
    this.breathDepth.gain.setTargetAtTime(v, t, 0.6);
  }

  /** A slow heartbeat (two soft thumps). bpm = 0 stops it. */
  heart(bpm: number) {
    if (bpm === this.heartBpm) return;
    this.heartBpm = bpm;
    clearInterval(this.heartTimer);
    if (bpm <= 0) return;
    const beat = () => { this.thump(52, 0.5, 0.22); setTimeout(() => this.thump(44, 0.36, 0.3), 190); };
    beat();
    this.heartTimer = window.setInterval(beat, 60_000 / bpm);
  }

  /** Let every continuous layer fall away: the silence is part of the piece. */
  hush() { this.sub(0); this.noise(0); this.tone(0); this.heart(0); this.breath(0); }

  /** A body hit: a deep sine falling into the sub range, with a dull thud of air and a long tail. */
  impact(strength = 1) {
    if (!this.enabled || !this.ac) return;
    const ac = this.ac, t = ac.currentTime;
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.frequency.setValueAtTime(96, t);
    osc.frequency.exponentialRampToValueAtTime(27, t + 0.35);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(strength, t + 0.012); // no click at the front
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8 + strength * 1.6);
    osc.connect(gain).connect(this.bus);
    osc.start(t); osc.stop(t + 2.6);
    this.burst(0.18, strength * 0.5, 160);
  }

  /** A small dull tick (a relay, a stamp), not a sharp click. */
  click(volume = 0.35) { this.thump(120, volume * 0.5, 0.05); }

  /** A short burst of static. */
  burst(seconds: number, volume: number, cutoff: number) {
    if (!this.enabled || !this.ac) return;
    const ac = this.ac, t = ac.currentTime;
    const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), gain = ac.createGain();
    src.buffer = this.noiseBuffer;
    lp.type = "lowpass"; lp.frequency.value = clamp(900 + cutoff * 2, 900, 8000);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume * 0.6), t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.12, seconds * 2));
    src.connect(lp).connect(gain).connect(this.bus);
    src.start(t, Math.random()); src.stop(t + Math.max(0.14, seconds * 2) + 0.02);
  }

  /** A short pitched note. Anything high is folded down into a low, soft, bell-like range. */
  blip(freq: number, seconds = 0.04, volume = 0.12, _type: OscillatorType = "sine") {
    if (!this.enabled || !this.ac) return;
    const ac = this.ac, t = ac.currentTime;
    const f = freq > 300 ? 150 * Math.pow(2, clamp(Math.log2(freq / 300) / 3, 0, 1.2)) : freq;
    const length = Math.max(0.5, seconds * 6);
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = "sine"; osc.frequency.value = f;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(this.bus);
    osc.start(t); osc.stop(t + length + 0.05);
  }

  private thump(freq: number, volume: number, seconds: number) {
    if (!this.enabled || !this.ac) return;
    const ac = this.ac, t = ac.currentTime;
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t + seconds);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds + 0.12);
    osc.connect(gain).connect(this.bus);
    osc.start(t); osc.stop(t + seconds + 0.2);
  }

  private build() {
    const ac = (this.ac = new AudioContext());

    // bus -> (dry + dark reverb) -> master -> limiter -> speakers
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -10; limiter.knee.value = 6; limiter.ratio.value = 16; limiter.attack.value = 0.004; limiter.release.value = 0.25;
    this.master = ac.createGain(); this.master.gain.value = 0;
    this.master.connect(limiter).connect(ac.destination);
    this.bus = ac.createGain();
    this.bus.connect(this.master);
    const reverb = ac.createConvolver(), wet = ac.createGain(), wetTone = ac.createBiquadFilter();
    reverb.buffer = this.impulse(ac, 4.5);
    wetTone.type = "lowpass"; wetTone.frequency.value = 900; // the room itself is dark
    wet.gain.value = 0.45;
    this.bus.connect(reverb).connect(wetTone).connect(wet).connect(this.master);

    // sub: two near-unison sines and a quiet tritone above, lightly saturated so small speakers still carry it
    const drive = ac.createWaveShaper();
    drive.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh(((i / 1023) * 2 - 1) * 1.8));
    this.subGain = ac.createGain(); this.subGain.gain.value = 0;
    this.subOsc = [ac.createOscillator(), ac.createOscillator(), ac.createOscillator()];
    this.subOsc.forEach((o, i) => {
      const g = ac.createGain(); g.gain.value = i === 2 ? 0.1 : 0.5;
      o.type = "sine"; o.frequency.value = 41; o.connect(g).connect(this.subGain); o.start();
    });
    this.subGain.connect(drive).connect(this.bus);

    // static: looped white noise, top end rolled off
    this.noiseBuffer = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const samples = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1; // white noise
    const src = ac.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
    this.noiseFilter = ac.createBiquadFilter(); this.noiseFilter.type = "lowpass"; this.noiseFilter.frequency.value = 4000; this.noiseFilter.Q.value = 0.5;
    this.noiseGain = ac.createGain(); this.noiseGain.gain.value = NOISE_FLOOR;
    src.connect(this.noiseFilter).connect(this.noiseGain).connect(this.bus); src.start();

    // cluster: two soft voices a semitone apart
    const toneFilter = ac.createBiquadFilter(); toneFilter.type = "lowpass"; toneFilter.frequency.value = 520;
    this.toneGain = ac.createGain(); this.toneGain.gain.value = 0;
    this.toneOsc = [ac.createOscillator(), ac.createOscillator()];
    for (const o of this.toneOsc) { o.type = "triangle"; o.frequency.value = 110; o.connect(toneFilter); o.start(); }
    toneFilter.connect(this.toneGain).connect(this.bus);

    // breath: band-passed air whose loudness swells and empties
    const air = ac.createBufferSource(); air.buffer = this.noiseBuffer; air.loop = true;
    const mouth = ac.createBiquadFilter(); mouth.type = "bandpass"; mouth.frequency.value = 520; mouth.Q.value = 0.9;
    const breathOut = ac.createGain(); breathOut.gain.value = 0;
    const breathLevel = ac.createGain(); breathLevel.gain.value = 0.35; // white noise is far louder in this band than the old rumble was
    this.breathBase = ac.createGain(); this.breathBase.gain.value = 0;
    this.breathDepth = ac.createGain(); this.breathDepth.gain.value = 0;
    const one = ac.createConstantSource(); one.offset.value = 1; one.start();
    const lung = ac.createOscillator(); lung.frequency.value = 0.21; lung.start();
    one.connect(this.breathBase).connect(breathOut.gain);   // gain = level * (1 + sin) : from silence up to 2 × level
    lung.connect(this.breathDepth).connect(breathOut.gain);
    air.connect(mouth).connect(breathOut).connect(breathLevel).connect(this.bus); air.start();

    // nothing holds its pitch: two very slow, unrelated drifts pull the drone and the cluster
    // a little flat and back, so the ear never finds a place to rest
    const drift = (hz: number, cents: number, targets: AudioParam[]) => {
      const lfo = ac.createOscillator(), depth = ac.createGain();
      lfo.frequency.value = hz; depth.gain.value = cents;
      lfo.connect(depth); targets.forEach((t) => depth.connect(t)); lfo.start();
    };
    drift(0.043, 22, [this.subOsc[1].detune, this.subOsc[2].detune]);
    drift(0.071, 35, [this.toneOsc[1].detune]);
    drift(0.029, 18, [this.toneOsc[0].detune]);
  }

  /** A synthetic room: decaying noise, darker towards the end. */
  private impulse(ac: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ac.sampleRate * seconds), buffer = ac.createBuffer(2, length, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let smooth = 0;
      for (let i = 0; i < length; i++) {
        const k = i / length;
        smooth += (Math.random() * 2 - 1 - smooth) * (0.5 - 0.42 * k); // low-pass that closes over time
        data[i] = smooth * Math.pow(1 - k, 2.6);
      }
    }
    return buffer;
  }
}

/** The static that is always there once the piece is running. */
const NOISE_FLOOR = 0.035;

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
