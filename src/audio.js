/**
 * Procedural Web Audio API sound engine for G0931: Halcyon Bolometer.
 * Generates atmospheric cove ambience and fantasy SFX without external assets.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.ambientStarted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    if (!this.ambientStarted) {
      this.startAmbient();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.35, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  startAmbient() {
    if (!this.ctx || this.ambientStarted) return;
    this.ambientStarted = true;

    // Soft filtered noise for sheltered cove water & wind
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.14;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  playTone(freq, duration, type = "sine", volume = 0.25, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSensorToggle(active) {
    if (active) {
      this.playTone(440, 0.28, "triangle", 0.22, 660);
    } else {
      this.playTone(520, 0.22, "triangle", 0.16, 330);
    }
  }

  playHeatDetected() {
    this.playTone(523.25, 0.25, "sine", 0.22);
    setTimeout(() => this.playTone(659.25, 0.3, "sine", 0.22), 90);
    setTimeout(() => this.playTone(783.99, 0.4, "sine", 0.25), 180);
  }

  playDash() {
    this.playTone(220, 0.16, "sawtooth", 0.12, 90);
  }

  playBatteryWarning() {
    this.playTone(240, 0.14, "square", 0.1);
    setTimeout(() => this.playTone(180, 0.18, "square", 0.1), 140);
  }

  playLevelComplete() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.55, "triangle", 0.22), i * 110);
    });
  }
}
