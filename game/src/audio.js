// Ember Clash — all sound is synthesized live with WebAudio. No audio files,
// no network: oscillators and filtered noise shaped into thuds, clinks, bells.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.35;
        this.master.connect(this.ctx.destination);
      } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggleMute() { this.muted = !this.muted; return this.muted; }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  _noise(dur, vol, filterFreq, type = 'lowpass') {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type; filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(this.master);
    src.start(t);
  }

  punch() { this._noise(0.09, 0.9, 900); this._tone(140, 0.1, 'sine', 0.8, 60); }
  kick() { this._noise(0.14, 1.0, 500); this._tone(100, 0.16, 'sine', 0.9, 45); }
  block() { this._tone(1250, 0.07, 'square', 0.25, 900); this._noise(0.05, 0.3, 4000, 'highpass'); }
  whiff() { this._noise(0.08, 0.25, 1800, 'bandpass'); }
  jump() { this._noise(0.12, 0.2, 1200, 'bandpass'); }
  special() { this._tone(220, 0.35, 'sawtooth', 0.4, 880); this._noise(0.3, 0.35, 2500, 'bandpass'); }
  hit() { this._tone(520, 0.12, 'triangle', 0.5, 260); }
  ko() {
    this._noise(0.5, 1.0, 300);
    this._tone(70, 0.5, 'sine', 1.0, 30);
    this._tone(880, 0.4, 'triangle', 0.25, 440);
  }
  bell() { this._tone(1046, 0.5, 'sine', 0.5); this._tone(1568, 0.7, 'sine', 0.3); }
  roundWin() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this._tone(f, 0.25, 'triangle', 0.4), i * 110)); }
  cheer() { this._noise(0.9, 0.25, 3000, 'highpass'); }
}
