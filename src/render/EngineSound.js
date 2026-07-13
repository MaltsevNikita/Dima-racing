export class EngineSound {
  constructor() {
    this.ctx = null;
    this.osc1 = null;
    this.osc2 = null;
    this.gain = null;
    this.filter = null;
    this.running = false;
    this._muted = false;
  }

  start() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.ctx.resume();

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 800;
      this.filter.Q.value = 0.5;
      this.filter.connect(this.ctx.destination);

      this.gain = this.ctx.createGain();
      this.gain.gain.value = 0;
      this.gain.connect(this.filter);

      this.osc1 = this.ctx.createOscillator();
      this.osc1.type = 'sawtooth';
      this.osc1.frequency.value = 80;
      this.osc1.connect(this.gain);
      this.osc1.start();

      this.osc2 = this.ctx.createOscillator();
      this.osc2.type = 'sine';
      this.osc2.frequency.value = 120;
      this.osc2.connect(this.gain);
      this.osc2.start();

      this.running = true;
    } catch (e) {
      console.warn('EngineSound: AudioContext not available');
    }
  }

  update(velocity, maxSpeed) {
    if (!this.running || !this.ctx) return;

    const ratio = Math.min(Math.abs(velocity) / maxSpeed, 1);
    const pitch = 80 + ratio * 140;
    const vol = (0.02 + ratio * 0.06) / 3;

    this.osc1.frequency.setTargetAtTime(pitch, this.ctx.currentTime, 0.1);
    this.osc2.frequency.setTargetAtTime(pitch * 1.5, this.ctx.currentTime, 0.1);
    if (!this._muted) {
      this.gain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);
    }
  }

  toggleMute() {
    this._muted = !this._muted;
    if (this._muted) {
      this.mute();
    }
    return this._muted;
  }

  mute() {
    if (this.running && this.ctx && this.gain) {
      this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  unmute() {
    // update() restores gain automatically on next call
  }

  stop() {
    this.running = false;
    try {
      if (this.osc1) { this.osc1.stop(); this.osc1.disconnect(); }
      if (this.osc2) { this.osc2.stop(); this.osc2.disconnect(); }
      if (this.gain) this.gain.disconnect();
      if (this.filter) this.filter.disconnect();
      if (this.ctx) this.ctx.close();
    } catch (e) { /* ignore */ }
    this.osc1 = null;
    this.osc2 = null;
    this.gain = null;
    this.filter = null;
    this.ctx = null;
  }
}
