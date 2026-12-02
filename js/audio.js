// ===================================================================
// AUDIO ENGINE: Coin Streaks, Eat Crunch, Powerups, Terrain & Spatial Audio
// ===================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.harmonyStep = 0;
    this.noiseBuffer = null;

    this.streamGain = null;
    this.ambientAccumulator = 0;
    this.cricketAccumulator = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.createNoiseBuffer();
      this.setupSpatialStream();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.startRomanticBGM();
  }

  createNoiseBuffer() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.04 * white)) / 1.04;
      lastOut = data[i];
      data[i] *= 2.5;
    }
    this.noiseBuffer = buffer;
  }

  setupSpatialStream() {
    if (!this.ctx || !this.noiseBuffer || this.streamGain) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 650;
      filter.Q.value = 0.85;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.0;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
      this.streamGain = gain;
    } catch (e) {}
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted && this.ctx) {
      this.ctx.suspend();
    } else if (this.ctx) {
      this.ctx.resume();
    }
    return this.muted;
  }

  startRomanticBGM() {
    if (this.bgmTimer) return;
    const chords = [
      [261.63, 329.63, 392.00, 523.25],
      [220.00, 261.63, 329.63, 440.00],
      [174.61, 220.00, 261.63, 349.23],
      [196.00, 246.94, 293.66, 392.00]
    ];

    const playChord = () => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const currentChord = chords[this.harmonyStep % chords.length];
      this.harmonyStep++;
      currentChord.forEach((freq, idx) => {
        setTimeout(() => this.playBellTone(freq, 2.2, 0.022), idx * 250);
      });
    };

    playChord();
    this.bgmTimer = setInterval(playChord, 4600);
  }

  playBellTone(freq, duration = 1.0, volume = 0.08, type = 'sine') {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  // Temple Run style escalating coin combo sound
  playCoinStreak(combo = 0) {
    const pentatonic = [587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
    const freq = pentatonic[combo % pentatonic.length];
    this.playBellTone(freq, 0.16, 0.07, 'sine');
    setTimeout(() => this.playBellTone(freq * 1.5, 0.14, 0.03, 'triangle'), 25);
  }

  // Playful marshmallow / snack crunch + energy refill chime
  playEatCrunch() {
    this.vibrate(30);
    if (this.noiseBuffer && !this.muted && this.ctx && this.ctx.state === 'running') {
      try {
        [0, 0.11].forEach(delay => {
          const now = this.ctx.currentTime + delay;
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 1400;
          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.07, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
          src.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          src.start(now, Math.random(), 0.08);
        });
      } catch (e) {}
    }
    setTimeout(() => this.playBellTone(659.25, 0.25, 0.06), 160);
    setTimeout(() => this.playBellTone(987.77, 0.35, 0.08), 240);
  }

  playPowerup() {
    this.vibrate([40, 40, 60]);
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.32, 0.08), i * 60);
    });
  }

  // CoC-style cheerful build hammer + sparkle chime!
  playBuildComplete() {
    this.vibrate([35, 45, 70]);
    [220, 220].forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.09, 0.09, 'triangle'), i * 110);
    });
    setTimeout(() => this.playBellTone(523.25, 0.25, 0.08), 240);
    setTimeout(() => this.playBellTone(659.25, 0.28, 0.08), 320);
    setTimeout(() => this.playBellTone(783.99, 0.45, 0.10), 400);
  }

  playAxeChop() {
    this.playBellTone(145, 0.08, 0.04, 'triangle');
  }

  playMonsterHit() {
    this.vibrate(40);
    this.playBellTone(190, 0.12, 0.10, 'sawtooth');
    setTimeout(() => this.playBellTone(520, 0.14, 0.08, 'triangle'), 45);
  }

  playMonsterDefeat() {
    this.vibrate([60, 50, 120]);
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.45, 0.09), i * 70);
    });
  }

  playRescuePartner() {
    this.vibrate([30, 40, 50]);
    [392, 493.88, 659.25].forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.35, 0.08), i * 65);
    });
  }

  playTerrainFootstep(terrain = 'grass') {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      if (terrain === 'wood') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(165 + Math.random() * 25, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.07);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (terrain === 'stone') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340 + Math.random() * 70, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.045);
        gain.gain.setValueAtTime(0.032, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } else {
        if (this.noiseBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 1100 + Math.random() * 250;
          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.03, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
          src.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          src.start(now, Math.random() * 1.2, 0.09);
        }
      }
    } catch (e) {}
  }

  playFootstep() { this.playTerrainFootstep('stone'); }

  updateSpatialAmbient(playerPos, isNightMode, delta) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running' || !playerPos) return;

    const waterDist = Math.min(
      Math.hypot(playerPos.x - (-39.8), playerPos.z - (-1.6)),
      Math.hypot(playerPos.x - (-30.0), playerPos.z - 0.0),
      Math.hypot(playerPos.x - 0.0, playerPos.z - 0.25)
    );
    if (this.streamGain) {
      const targetStreamVol = Math.max(0, 1.0 - waterDist / 11.0) * 0.038;
      this.streamGain.gain.setTargetAtTime(targetStreamVol, this.ctx.currentTime, 0.2);
    }

    const fireDist = Math.min(
      Math.hypot(playerPos.x - (-26.1), playerPos.z - (-2.5)),
      Math.hypot(playerPos.x - (-14.55), playerPos.z - 0.05)
    );
    this.ambientAccumulator += delta;
    if (fireDist < 8.5 && this.ambientAccumulator > 0.16) {
      this.ambientAccumulator = 0;
      if (Math.random() < 0.6 * (1 - fireDist / 8.5)) {
        this.playCrackle((1 - fireDist / 8.5) * 0.035);
      }
    }
  }

  playCrackle(vol = 0.025) {
    if (!this.ctx || !this.noiseBuffer) return;
    try {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 2600 + Math.random() * 1200;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now, Math.random() * 1.4, 0.04);
    } catch (e) {}
  }

  playVoiceCue(isBoy = true) {
    const f1 = isBoy ? 310 : 490;
    const f2 = isBoy ? 350 : 560;
    this.playBellTone(f1, 0.14, 0.03, 'triangle');
    setTimeout(() => this.playBellTone(f2, 0.18, 0.028, 'triangle'), 65);
  }

  playHeartCollect() {
    this.vibrate(45);
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.55, 0.09), i * 75);
    });
  }

  playHoldHands() {
    this.vibrate([35, 50, 35]);
    [392.00, 493.88, 587.33, 783.99].forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.7, 0.06), i * 55);
    });
  }

  playStageClear() {
    this.vibrate([80, 100, 150, 100, 200]);
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.7, 0.12), i * 160);
    });
  }

  vibrate(pattern) {
    if (window.navigator && window.navigator.vibrate) {
      try { window.navigator.vibrate(pattern); } catch (e) {}
    }
  }

  playChime(freq = 523) { this.playBellTone(freq, 0.4, 0.06); }
  playFanfare() { this.playStageClear(); }
  toggle() { this.toggleMute(); return !this.muted; }
}

window.SoundEngine = SoundEngine;
window.SoundManager = SoundEngine;
window.soundEngine = new SoundEngine();
