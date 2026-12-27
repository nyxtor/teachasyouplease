// Procedural Web Audio API sound & music engine (zero external assets required)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmTimer = null;
    this.bgmMode = 'none';
    this.bgmStep = 0;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopBgm();
    } else {
      this.ensureContext();
      if (this.bgmMode !== 'none') {
        this.startBgm(this.bgmMode);
      }
    }
    return this.enabled;
  }

  playTone({ freq = 440, endFreq = null, type = 'triangle', duration = 0.12, gain = 0.18, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise({ duration = 0.12, gain = 0.2, filterFreq = 1200, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  // Funny speech blip while typing dialogue
  playVoiceBlip(pitch = 320) {
    const jitter = (Math.random() - 0.5) * 70;
    this.playTone({
      freq: pitch + jitter,
      endFreq: pitch + jitter * 0.5 + 30,
      type: 'square',
      duration: 0.045,
      gain: 0.045
    });
  }

  // Stamp slam on desk
  playStamp(isRefuse = false) {
    this.playTone({ freq: isRefuse ? 180 : 250, endFreq: 55, type: 'triangle', duration: 0.16, gain: 0.3 });
    this.playNoise({ duration: 0.08, gain: 0.25, filterFreq: isRefuse ? 900 : 1400 });
    if (isRefuse) {
      this.playTone({ freq: 520, endFreq: 210, type: 'sawtooth', duration: 0.25, gain: 0.16, delay: 0.05 });
    } else {
      this.playTone({ freq: 523, endFreq: 659, type: 'sine', duration: 0.14, gain: 0.14, delay: 0.06 });
    }
  }

  // Paperwork heavy thud onto desk
  playPaperThud() {
    this.playNoise({ duration: 0.11, gain: 0.28, filterFreq: 550 });
    this.playTone({ freq: 140, endFreq: 55, type: 'sine', duration: 0.15, gain: 0.22 });
  }

  // Overdrive / Snap alarm!
  playSnapAlarm() {
    for (let i = 0; i < 3; i++) {
      this.playTone({
        freq: 760,
        endFreq: 1180,
        type: 'sawtooth',
        duration: 0.14,
        gain: 0.2,
        delay: i * 0.16
      });
    }
    this.playNoise({ duration: 0.35, gain: 0.3, filterFreq: 400, delay: 0.1 });
  }

  // Pointer / Slap hand swing
  playSwing(weaponLevel = 1) {
    const base = weaponLevel === 1 ? 650 : weaponLevel === 2 ? 480 : 880;
    this.playNoise({ duration: 0.09, gain: 0.16, filterFreq: base * 2 });
    this.playTone({ freq: base, endFreq: base * 0.35, type: 'triangle', duration: 0.09, gain: 0.12 });
  }

  // Crisp comic slap / smack hit
  playHit(heavy = false, combo = 1) {
    const pitchBoost = Math.min(combo * 24, 240);
    this.playNoise({ duration: heavy ? 0.14 : 0.08, gain: heavy ? 0.36 : 0.24, filterFreq: heavy ? 1100 : 1800 });
    this.playTone({
      freq: (heavy ? 240 : 320) + pitchBoost,
      endFreq: 70,
      type: heavy ? 'sawtooth' : 'triangle',
      duration: heavy ? 0.18 : 0.1,
      gain: heavy ? 0.28 : 0.2
    });
  }

  // Deflect / Parry ding!
  playParry() {
    this.playTone({ freq: 1180, endFreq: 1760, type: 'sine', duration: 0.22, gain: 0.25 });
    this.playTone({ freq: 1760, endFreq: 2350, type: 'triangle', duration: 0.26, gain: 0.18, delay: 0.04 });
    this.playNoise({ duration: 0.06, gain: 0.22, filterFreq: 3200 });
  }

  // Dodge whoosh
  playDodge(perfect = false) {
    this.playNoise({ duration: 0.14, gain: 0.18, filterFreq: 1500 });
    this.playTone({ freq: 380, endFreq: 740, type: 'sine', duration: 0.13, gain: 0.12 });
    if (perfect) {
      this.playTone({ freq: 880, endFreq: 1320, type: 'triangle', duration: 0.28, gain: 0.22, delay: 0.03 });
    }
  }

  // Throw chalk / eraser
  playThrow() {
    this.playTone({ freq: 520, endFreq: 920, type: 'sine', duration: 0.09, gain: 0.14 });
  }

  // Player hurt
  playPlayerHurt() {
    this.playTone({ freq: 210, endFreq: 85, type: 'sawtooth', duration: 0.22, gain: 0.26 });
    this.playNoise({ duration: 0.12, gain: 0.24, filterFreq: 700 });
  }

  // Furniture crash
  playCrash() {
    this.playNoise({ duration: 0.18, gain: 0.22, filterFreq: 850 });
    this.playTone({ freq: 150, endFreq: 52, type: 'square', duration: 0.16, gain: 0.14 });
  }

  // School bell chime (Westminster-style KO & stage clear!)
  playSchoolBell() {
    const notes = [659.25, 523.25, 587.33, 392.0];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'sine', duration: 0.36, gain: 0.16, delay: idx * 0.22 });
      this.playTone({ freq: f * 2, type: 'triangle', duration: 0.24, gain: 0.05, delay: idx * 0.22 });
    });
  }

  // Boss warning beep
  playBossWarn() {
    this.playTone({ freq: 440, endFreq: 660, type: 'sawtooth', duration: 0.14, gain: 0.14 });
  }

  // Weapon upgrade fanfare
  playUpgrade() {
    const seq = [523, 659, 784, 1046];
    seq.forEach((f, i) => {
      this.playTone({ freq: f, type: 'triangle', duration: 0.16, gain: 0.18, delay: i * 0.08 });
    });
  }

  startBgm(mode) {
    this.bgmMode = mode;
    this.stopBgm(false);
    if (!this.enabled || mode === 'none') return;

    const deskNotes = [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 440.0, 349.2];
    const brawlBass = [130.8, 130.8, 155.6, 174.6, 130.8, 196.0, 174.6, 155.6];
    const brawlLead = [523.2, 0, 622.2, 587.3, 523.2, 698.5, 622.2, 784.0];
    const bossBass = [110.0, 110.0, 130.8, 146.8, 110.0, 164.8, 155.6, 146.8];
    const bossLead = [440.0, 523.2, 659.2, 622.2, 440.0, 784.0, 698.5, 659.2];

    const intervalMs = mode === 'desk' ? 360 : mode === 'boss' ? 155 : 175;
    this.bgmStep = 0;

    this.bgmTimer = window.setInterval(() => {
      if (!this.enabled) return;
      const step = this.bgmStep % 8;
      if (mode === 'desk') {
        const n = deskNotes[step];
        this.playTone({ freq: n, type: 'triangle', duration: 0.2, gain: 0.035 });
        if (step % 2 === 0) {
          this.playTone({ freq: n * 0.5, type: 'sine', duration: 0.25, gain: 0.04 });
        }
      } else {
        const bass = (mode === 'boss' ? bossBass : brawlBass)[step];
        const lead = (mode === 'boss' ? bossLead : brawlLead)[step];
        this.playTone({ freq: bass, type: 'sawtooth', duration: 0.11, gain: 0.05 });
        if (lead > 0 && (this.bgmStep % 16 >= 4)) {
          this.playTone({ freq: lead, type: 'square', duration: 0.09, gain: 0.032 });
        }
        if (step % 2 === 1) {
          this.playNoise({ duration: 0.04, gain: 0.035, filterFreq: 4500 });
        }
      }
      this.bgmStep++;
    }, intervalMs);
  }

  stopBgm(resetMode = true) {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (resetMode) this.bgmMode = 'none';
  }
}

export const sound = new SoundEngine();
