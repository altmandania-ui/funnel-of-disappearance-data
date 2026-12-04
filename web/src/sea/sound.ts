/**
 * The few sounds of the plate, all made here: low and soft, never shrill. A plucked string, a
 * dull knock, a breath of wind. They start only after the first click, as browsers require, and
 * can be turned off.
 */
export class Sound {
  private ctx: AudioContext | null = null; on = true;
  private ready() { if (!this.on) return null; try { this.ctx ??= new AudioContext(); void this.ctx.resume(); } catch { this.ctx = null; } return this.ctx; }
  wake() { this.ready(); }
  /** a plucked string: `hz` low for a long string or a thick bar */
  pluck(hz: number, loud = 0.12) {
    const c = this.ready(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), t = c.currentTime;
    o.type = "triangle"; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * 0.985, t + 1.4);
    f.type = "lowpass"; f.frequency.value = Math.min(900, hz * 5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(f).connect(g).connect(c.destination); o.start(t); o.stop(t + 1.7);
  }
  /** a dull knock: something heavy set down, or a light switched */
  thud(loud = 0.2) {
    const c = this.ready(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = "sine"; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.28);
    g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.45);
  }
  /** a breath of wind, or a crowd turning */
  hush(loud = 0.07, seconds = 1.2) {
    const c = this.ready(); if (!c) return;
    const len = Math.floor(c.sampleRate * seconds), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { last = (last + (Math.random() * 2 - 1) * 0.04) / 1.04; d[i] = last * 6 * Math.sin((Math.PI * i) / len); }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = "lowpass"; f.frequency.value = 520; g.gain.value = loud;
    s.connect(f).connect(g).connect(c.destination); s.start();
  }
  close() { void this.ctx?.close(); this.ctx = null; }
}
