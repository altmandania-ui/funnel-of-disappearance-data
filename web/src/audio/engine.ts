/**
 * The sound of the piece.
 *
 * Two beds carry it:
 *  - "opening": a deep drone under the opening facts and the closing account. It is synthesized, not a
 *               recording, so it has no loop point and no swell: it holds, and never comes round again
 *  - "static":  a recording of AM radio static (web/public/sounds, credits in CREDITS.md there), under
 *               every scene; its loudness follows the data
 * On top of the beds, driven by the same numbers as the image:
 *  - sub:    a synthesized sub-bass drone with a tritone inside it (felt more than heard)
 *  - tone:   a quiet low cluster a semitone apart, far in the background
 *  - impact: a recorded cinematic hit plus a synthesized sub drop
 *  - children: a recording of a schoolyard at break, used once, in the opening, in front of everything
 *              else, and then cut off
 * Everything runs into a dark reverb and a limiter, so it can be played loud.
 *
 * If a recording is missing (the files are not in git), that part falls back to synthesis:
 * white noise for the static, a synthesized thump for the impact.
 *
 * Scenes describe intent (a level 0..1, a frequency); this engine decides how that sounds.
 * Browsers only allow sound after a click, so it starts from the entry button.
 */

export type Bed = "opening" | "static" | "none";
type SampleName = "static" | "impact" | "children";

const SAMPLES: SampleName[] = ["static", "impact", "children"];
/** The schoolyard recording fades in and out at its ends: play and loop only the full part between (seconds). */
const CHILDREN_FROM = 1.5, CHILDREN_TAIL = 5;
/** Every recording is brought to this loudness before its own mix level is applied. */
const TARGET_RMS = 0.16;
/** The static never fully stops while a scene is on: silence here is an empty channel. */
const STATIC_FLOOR = 0.07;

export class AudioEngine {
  enabled = false;
  private ac: AudioContext | null = null;
  private master!: GainNode;
  private clean!: GainNode; // a second way out that bypasses the limiter
  private bus!: GainNode;
  private buffers: Partial<Record<SampleName, AudioBuffer>> = {};
  /** Per-recording gain that brings each file to the same loudness (they arrive at very different levels). */
  private trim: Partial<Record<SampleName, number>> = {};
  private bed: Bed = "none";
  private droneGain!: GainNode;
  private droneLevel = 1;
  private childrenSource: AudioBufferSourceNode | null = null;
  private childrenTap!: AnalyserNode;
  private masterTap!: AnalyserNode;
  private staticGain!: GainNode;
  private childrenGain!: GainNode;
  private childrenFilter!: BiquadFilterNode;
  private childrenWant = { presence: 0, clarity: 1 };
  private subOsc!: [OscillatorNode, OscillatorNode, OscillatorNode];
  private subGain!: GainNode;
  private noiseGain!: GainNode;   // synthesized fallback for the static
  private noiseBuffer!: AudioBuffer;
  private toneOsc!: [OscillatorNode, OscillatorNode];
  private toneGain!: GainNode;
  private noiseLevel = 0;

  /** Must be called from a user gesture. */
  start() {
    if (!this.ac) { this.build(); void this.load(); }
    void this.ac!.resume();
    this.setEnabled(true);
  }

  setEnabled(on: boolean) {
    this.enabled = on && !!this.ac;
    if (!this.ac) return;
    this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ac.currentTime, 0.05);
    this.clean.gain.setTargetAtTime(on ? 0.9 : 0, this.ac.currentTime, 0.05);
  }

  /** Which recorded bed is playing: the drone (opening / closing), the static (scenes), or neither. */
  setBed(bed: Bed, level = 1) {
    this.bed = bed;
    this.droneLevel = level;
    if (!this.ac) return;
    this.droneGain.gain.setTargetAtTime(bed === "opening" ? 0.5 * clamp(level, 0, 1) : 0, this.ac.currentTime, 0.6);
    this.applyStatic();
  }

  /** How loud the static is, 0..1: scenes raise it with the data. A faint floor stays at 0. */
  noise(level: number, _cutoff = 1800) {
    this.noiseLevel = clamp(level, 0, 1.5);
    this.applyStatic();
  }

  /** Continuous sub-bass drone. level 0..1, freq in Hz (30–60 is felt more than heard). */
  sub(level: number, freq = 41) {
    if (!this.ac) return;
    const t = this.ac.currentTime, f = clamp(freq, 28, 70);
    this.subGain.gain.setTargetAtTime(clamp(level, 0, 1.2) * 0.8, t, 0.25);
    this.subOsc[0].frequency.setTargetAtTime(f, t, 0.3);
    this.subOsc[1].frequency.setTargetAtTime(f * 1.007, t, 0.3);
    this.subOsc[2].frequency.setTargetAtTime(f * 2 * Math.SQRT2, t, 0.3); // octave + tritone: it never resolves
  }

  /** A quiet dissonant cluster. Any frequency is folded into 55–220 Hz, with a second voice a semitone above. */
  tone(level: number, freq = 8000) {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    const f = 55 * Math.pow(2, clamp(Math.log2(Math.max(40, freq) / 40) / 4.2, 0, 2));
    this.toneGain.gain.setTargetAtTime(clamp(level, 0, 0.3) * 0.6, t, 0.2);
    this.toneOsc[0].frequency.setTargetAtTime(f, t, 0.25);
    this.toneOsc[1].frequency.setTargetAtTime(f * 1.0595, t, 0.25);
  }

  /**
   * Children playing. presence 0..1 is how loud; clarity 1 is as recorded (close, bright),
   * 0 is as if heard through a wall. There is no synthesized fallback: without the file it is silent.
   */
  children(presence: number, clarity = 1, seconds = 0.5) {
    const was = this.childrenWant.presence;
    this.childrenWant = { presence: clamp(presence, 0, 1), clarity: clamp(clarity, 0, 1) };
    if (!this.ac) return;
    const t = this.ac.currentTime, k = Math.max(0.02, seconds / 3);
    if (this.childrenWant.presence > 0 && (was === 0 || !this.childrenSource)) this.startChildren();
    this.childrenGain.gain.setTargetAtTime(this.buffers.children ? this.childrenWant.presence * 1.3 : 0, t, k);
    this.childrenFilter.frequency.setTargetAtTime(220 * Math.pow(40, this.childrenWant.clarity), t, k); // 220 Hz .. 8.8 kHz
  }

  /** Loudness right now (RMS, 0..1) of the children alone and of everything together: for checking the mix. */
  levels() {
    const rms = (tap: AnalyserNode) => {
      const data = new Float32Array(tap.fftSize);
      tap.getFloatTimeDomainData(data);
      return Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / data.length);
    };
    return this.ac ? { children: rms(this.childrenTap), all: rms(this.masterTap) } : { children: 0, all: 0 };
  }

  /** Let the synthesized layers fall away. The bed (drone or static floor) stays. */
  hush() { this.sub(0); this.noise(0); this.tone(0); }

  /** A body hit: the recorded boom (when present) over a sine that falls into the sub range. */
  impact(strength = 1) {
    if (!this.enabled || !this.ac) return;
    const ac = this.ac, t = ac.currentTime;
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.frequency.setValueAtTime(96, t);
    osc.frequency.exponentialRampToValueAtTime(27, t + 0.35);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(strength * (this.buffers.impact ? 0.6 : 1), t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8 + strength * 1.6);
    osc.connect(gain).connect(this.bus);
    osc.start(t); osc.stop(t + 2.6);
    if (this.buffers.impact) {
      const src = ac.createBufferSource(), g = ac.createGain();
      src.buffer = this.buffers.impact;
      src.playbackRate.value = 0.8; // slowed down: lower and longer
      g.gain.value = clamp(strength, 0, 1) * 0.9 * (this.trim.impact ?? 1);
      src.connect(g).connect(this.bus);
      src.start(t);
    } else this.burst(0.18, strength * 0.5, 160);
  }

  /** A small dull tick (a relay, a stamp). */
  click(volume = 0.35) { this.thump(120, volume * 0.5, 0.05); }

  /** A short burst of static. */
  burst(seconds: number, volume: number, _cutoff = 1800) {
    if (!this.enabled || !this.ac) return;
    const ac = this.ac, t = ac.currentTime, length = Math.max(0.12, seconds * 2);
    const src = ac.createBufferSource(), gain = ac.createGain();
    const recorded = this.buffers.static;
    src.buffer = recorded ?? this.noiseBuffer;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume * (recorded ? 1.2 * (this.trim.static ?? 1) : 0.5)), t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    src.connect(gain).connect(this.bus);
    src.start(t, Math.random() * Math.max(0, src.buffer.duration - length - 0.1));
    src.stop(t + length + 0.02);
  }

  /** A short pitched note. Anything high is folded down into a low, soft range. */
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

  // ------------------------------------------------------------------ internals

  /** The static follows the data only while it is the bed; outside scenes it is off. */
  private applyStatic() {
    if (!this.ac) return;
    const level = this.bed === "static" ? STATIC_FLOOR + this.noiseLevel * 0.75 : this.bed === "opening" ? this.noiseLevel * 0.5 : 0;
    const t = this.ac.currentTime, recorded = !!this.buffers.static;
    // quick moves on purpose: slow swells of noise sound like the sea
    this.staticGain.gain.setTargetAtTime(recorded ? level : 0, t, 0.04);
    this.noiseGain.gain.setTargetAtTime(recorded ? 0 : level * 0.45, t, 0.04);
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

  /** Fetch and decode the recordings; each one starts looping (silently) as soon as it is ready. */
  private async load() {
    const ac = this.ac!;
    await Promise.all(SAMPLES.map(async (name) => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}sounds/${name}.mp3`);
        if (!res.ok) return;
        const buffer = await ac.decodeAudioData(await res.arrayBuffer());
        const data = buffer.getChannelData(0);
        let sum = 0, count = 0;
        for (let i = 0; i < data.length; i += 64) { sum += data[i]! * data[i]!; count++; }
        this.trim[name] = clamp(TARGET_RMS / Math.max(0.0005, Math.sqrt(sum / Math.max(1, count))), 0.25, 30);
        this.buffers[name] = buffer;
      } catch { /* missing or undecodable: the synthesized fallback stays in use */ }
    }));
    const loop = (name: SampleName, into: GainNode) => {
      const buffer = this.buffers[name];
      if (!buffer) return;
      const src = ac.createBufferSource();
      src.buffer = buffer; src.loop = true;
      src.loopStart = 0.05; src.loopEnd = Math.max(0.1, buffer.duration - 0.05); // skip the encoder padding at both ends
      const level = ac.createGain(); level.gain.value = this.trim[name] ?? 1;
      src.connect(level).connect(into); src.start();
    };
    loop("static", this.staticGain);
    if (this.childrenWant.presence > 0) this.startChildren();
    this.children(this.childrenWant.presence, this.childrenWant.clarity);
    this.setBed(this.bed, this.droneLevel);
  }

  /** The schoolyard starts from the same place every time the screen about children opens. */
  private startChildren() {
    const ac = this.ac!, buffer = this.buffers.children;
    if (!buffer) return;
    try { this.childrenSource?.stop(); } catch { /* already stopped */ }
    const src = (this.childrenSource = ac.createBufferSource());
    src.buffer = buffer; src.loop = true;
    src.loopStart = CHILDREN_FROM; src.loopEnd = Math.max(CHILDREN_FROM + 1, buffer.duration - CHILDREN_TAIL);
    const level = ac.createGain(); level.gain.value = this.trim.children ?? 1;
    src.connect(level).connect(this.childrenFilter);
    src.start(0, Math.min(CHILDREN_FROM, buffer.duration / 2));
  }

  private build() {
    const ac = (this.ac = new AudioContext());

    // bus -> (dry + dark reverb) -> master -> limiter -> speakers
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -10; limiter.knee.value = 6; limiter.ratio.value = 16; limiter.attack.value = 0.004; limiter.release.value = 0.25;
    this.master = ac.createGain(); this.master.gain.value = 0;
    this.master.connect(limiter).connect(ac.destination);
    this.masterTap = ac.createAnalyser(); this.masterTap.fftSize = 8192; limiter.connect(this.masterTap);
    this.bus = ac.createGain();
    this.bus.connect(this.master);
    const reverb = ac.createConvolver(), wet = ac.createGain(), wetTone = ac.createBiquadFilter();
    reverb.buffer = this.impulse(ac, 4.5);
    wetTone.type = "lowpass"; wetTone.frequency.value = 900;
    wet.gain.value = 0.4;
    this.bus.connect(reverb).connect(wetTone).connect(wet).connect(this.master);

    // the opening drone: a low, dark cluster that simply holds. No near-unison pairs (they beat like a
    // slow wave) and no loudness movement; the minor second inside it gives a rough edge instead of a pulse.
    // Only its colour moves, slowly, so it never sounds like the same moment twice.
    this.droneGain = ac.createGain(); this.droneGain.gain.value = 0;
    const droneFilter = ac.createBiquadFilter(); droneFilter.type = "lowpass"; droneFilter.frequency.value = 340; droneFilter.Q.value = 0.5;
    const droneVoices: [OscillatorType, number, number][] = [["sawtooth", 55, 0.5], ["triangle", 110, 0.3], ["sine", 116.54, 0.16], ["sine", 164.81, 0.1], ["sawtooth", 36.71, 0.3]];
    const droneOsc = droneVoices.map(([type, freq, gain]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = freq; g.gain.value = gain;
      o.connect(g).connect(droneFilter); o.start();
      return o;
    });
    droneFilter.connect(this.droneGain).connect(this.bus);

    // the static goes straight to the master so the reverb does not smear it into a wash
    this.staticGain = ac.createGain(); this.staticGain.gain.value = 0; this.staticGain.connect(this.master);

    this.childrenFilter = ac.createBiquadFilter(); this.childrenFilter.type = "lowpass"; this.childrenFilter.frequency.value = 8800;
    this.childrenGain = ac.createGain(); this.childrenGain.gain.value = 0;
    // The children are left as recorded: no reverb, and they do not pass through the limiter (it crushed
    // them into something harsh). Their own soft ceiling only catches the loudest shouts.
    this.clean = ac.createGain(); this.clean.gain.value = 0; this.clean.connect(ac.destination);
    const even = ac.createDynamicsCompressor();
    even.threshold.value = -9; even.knee.value = 9; even.ratio.value = 3; even.attack.value = 0.005; even.release.value = 0.2;
    this.childrenFilter.connect(this.childrenGain).connect(even).connect(this.clean);
    this.childrenTap = ac.createAnalyser(); this.childrenTap.fftSize = 8192; even.connect(this.childrenTap);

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

    // fallback static: white noise with the very top rolled off
    this.noiseBuffer = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const samples = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
    const top = ac.createBiquadFilter(); top.type = "lowpass"; top.frequency.value = 6000;
    this.noiseGain = ac.createGain(); this.noiseGain.gain.value = 0;
    src.connect(top).connect(this.noiseGain).connect(this.master); src.start();

    // cluster: two soft voices a semitone apart
    const toneFilter = ac.createBiquadFilter(); toneFilter.type = "lowpass"; toneFilter.frequency.value = 520;
    this.toneGain = ac.createGain(); this.toneGain.gain.value = 0;
    this.toneOsc = [ac.createOscillator(), ac.createOscillator()];
    for (const o of this.toneOsc) { o.type = "triangle"; o.frequency.value = 110; o.connect(toneFilter); o.start(); }
    toneFilter.connect(this.toneGain).connect(this.bus);

    // nothing holds its pitch: very slow, unrelated drifts pull the drone and the cluster slightly flat and back
    const drift = (hz: number, cents: number, targets: AudioParam[]) => {
      const lfo = ac.createOscillator(), depth = ac.createGain();
      lfo.frequency.value = hz; depth.gain.value = cents;
      lfo.connect(depth); targets.forEach((p) => depth.connect(p)); lfo.start();
    };
    drift(0.043, 22, [this.subOsc[1].detune, this.subOsc[2].detune]);
    drift(0.071, 35, [this.toneOsc[1].detune]);
    drift(0.029, 18, [this.toneOsc[0].detune]);
    drift(0.017, 70, [droneFilter.frequency]);
    drift(0.011, 9, [droneOsc[1]!.detune, droneOsc[3]!.detune]);
  }

  /** A synthetic room: decaying noise, darker towards the end. */
  private impulse(ac: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ac.sampleRate * seconds), buffer = ac.createBuffer(2, length, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let smooth = 0;
      for (let i = 0; i < length; i++) {
        const k = i / length;
        smooth += (Math.random() * 2 - 1 - smooth) * (0.5 - 0.42 * k);
        data[i] = smooth * Math.pow(1 - k, 2.6);
      }
    }
    return buffer;
  }
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
