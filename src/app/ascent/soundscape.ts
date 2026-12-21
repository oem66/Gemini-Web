/** Constructed only after a sound-button gesture. */
export class Soundscape {
  private readonly ctx = new AudioContext();
  private readonly gain = this.ctx.createGain();
  private timer = 0;
  private enabled = false;
  constructor() {
    const ctx = this.ctx,
      gain = this.gain;
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
    let noise = buffer.getChannelData(0);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
    const air = ctx.createBufferSource();
    air.loop = true;
    air.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const bed = ctx.createGain();
    bed.gain.value = 0.23;
    air.connect(filter).connect(bed).connect(gain);
    air.start();
    [73.42, 110, 146.83, 220.32, 277.18, 329.63].forEach((freq, i) => {
      const osc = ctx.createOscillator(),
        amp = ctx.createGain(),
        lfo = ctx.createOscillator(),
        mod = ctx.createGain();
      osc.frequency.value = freq;
      amp.gain.value = 0.027 / (i + 1);
      lfo.frequency.value = 0.044 + 0.007 * i;
      mod.gain.value = 0.024 / (i + 1);
      lfo.connect(mod).connect(amp.gain);
      lfo.start();
      osc.connect(amp).connect(gain);
      osc.start();
    });
  }
  chime(i: number) {
    if (!this.enabled) return;
    const ctx = this.ctx,
      t = ctx.currentTime;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.value = [293.66, 329.63, 440, 493.88, 554.36, 587.33][i % 6];
    g.gain.setValueAtTime(0.00001, t);
    g.gain.exponentialRampToValueAtTime(0.022, t + 0.22);
    g.gain.exponentialRampToValueAtTime(0.00001, t + 3);
    o.connect(g).connect(this.gain);
    o.start();
    o.stop(t + 3.1);
  }

  set(on: boolean, index: number) {
    this.enabled = on;
    clearTimeout(this.timer);
    this.gain.gain.setTargetAtTime(on ? 0.66 : 0, this.ctx.currentTime, 0.18);
    if (on) {
      this.chime(index);
      return this.ctx.resume();
    }
    this.timer = window.setTimeout(() => this.visibility(), 1250);
    return Promise.resolve();
  }
  visibility() {
    if (document.hidden || !this.enabled) void this.ctx.suspend();
    else void this.ctx.resume();
  }
  destroy() {
    clearTimeout(this.timer);
    void this.ctx.close();
  }
}
