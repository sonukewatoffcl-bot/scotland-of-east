// ===================================================================
// AUDIO ENGINE: Procedural Web Audio Synth + Terrain Footsteps & Spatial Ambient
// Zero external dependencies — works smoothly on desktop & mobile Safari
// ===================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.harmonyStep = 0;
    this.noiseBuffer = null;

    // Spatial ambient timers/nodes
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
      // Pink-ish warm noise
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

  // Soft romantic chord progression
  startRomanticBGM() {
    if (this.bgmTimer) return;
    const chords = [
      [261.63, 329.63, 392.00, 523.25], // C major
      [220.00, 261.63, 329.63, 440.00], // A minor
      [174.61, 220.00, 261.63, 349.23], // F major
      [196.00, 246.94, 293.66, 392.00]  // G major
    ];

    const playChord = () => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const currentChord = chords[this.harmonyStep % chords.length];
      this.harmonyStep++;

      currentChord.forEach((freq, idx) => {
        setTimeout(() => {
          this.playBellTone(freq, 2.4, 0.025);
        }, idx * 260);
      });
    };

    playChord();
    this.bgmTimer = setInterval(playChord, 4400);
  }

  playBellTone(freq, duration = 1.0, volume = 0.08, type = 'sine') {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  // Terrain-aware Footstep Synthesizer
  playTerrainFootstep(terrain = 'grass') {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      if (terrain === 'wood') {
        // Warm hollow bridge plank knock
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(165 + Math.random() * 25, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.07);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (terrain === 'stone') {
        // Crisp cobblestone click
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340 + Math.random() * 80, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.045);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (terrain === 'candy') {
        // Soft bouncy candyland step
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240 + Math.random() * 40, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.075);
      } else {
        // Soft grass rustle using filtered noise
        if (this.noiseBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 1100 + Math.random() * 300;
          filter.Q.value = 1.4;
          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.035, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
          src.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          src.start(now, Math.random() * 1.2, 0.09);
        }
      }
    } catch (e) {}
  }

  playFootstep() {
    this.playTerrainFootstep('stone');
  }

  // Spatial Ambient Audio (Campfire crackle, waterfall stream, night crickets)
  updateSpatialAmbient(playerPos, isNightMode, delta) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running' || !playerPos) return;

    // 1. Running stream / waterfall proximity (Stage 1 cliff X=-39.8, Stage 2 river X=-30, Stage 4 stream X=0)
    const waterDist = Math.min(
      Math.hypot(playerPos.x - (-39.8), playerPos.z - (-1.6)),
      Math.hypot(playerPos.x - (-30.0), playerPos.z - 0.0),
      Math.hypot(playerPos.x - 0.0, playerPos.z - 0.25)
    );
    if (this.streamGain) {
      const targetStreamVol = Math.max(0, 1.0 - waterDist / 11.0) * 0.045;
      this.streamGain.gain.setTargetAtTime(targetStreamVol, this.ctx.currentTime, 0.2);
    }

    // 2. Campfire crackle proximity (Stage 2 campfire X=-26.1 Z=-2.5, Stage 3 campfire X=-14.55 Z=0.05)
    const fireDist = Math.min(
      Math.hypot(playerPos.x - (-26.1), playerPos.z - (-2.5)),
      Math.hypot(playerPos.x - (-14.55), playerPos.z - 0.05)
    );
    this.ambientAccumulator += delta;
    if (fireDist < 8.5 && this.ambientAccumulator > 0.14) {
      this.ambientAccumulator = 0;
      if (Math.random() < 0.65 * (1 - fireDist / 8.5)) {
        this.playCrackle((1 - fireDist / 8.5) * 0.04);
      }
    }

    // 3. Night crickets in Night Glow mode
    if (isNightMode) {
      this.cricketAccumulator += delta;
      if (this.cricketAccumulator > 2.6) {
        this.cricketAccumulator = 0;
        if (Math.random() < 0.7) {
          this.playCricketChirp();
        }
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
      filter.frequency.value = 2600 + Math.random() * 1400;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now, Math.random() * 1.4, 0.04);
    } catch (e) {}
  }

  playCricketChirp() {
    if (!this.ctx) return;
    const base = 3900 + Math.random() * 350;
    [0, 0.06, 0.12].forEach(offset => {
      setTimeout(() => {
        this.playBellTone(base, 0.04, 0.008, 'sine');
      }, offset * 1000);
    });
  }

  // Diegetic Speech Bubble Voice Cue
  playVoiceCue(isBoy = true) {
    const f1 = isBoy ? 310 : 490;
    const f2 = isBoy ? 350 : 560;
    this.playBellTone(f1, 0.14, 0.035, 'triangle');
    setTimeout(() => this.playBellTone(f2, 0.18, 0.03, 'triangle'), 65);
  }

  playMusicalNote(freq) {
    this.playBellTone(freq, 0.85, 0.11, 'sine');
    setTimeout(() => this.playBellTone(freq * 1.5, 0.6, 0.04, 'triangle'), 30);
  }

  // Heart Discovered Fanfare
  playHeartCollect() {
    this.vibrate(45);
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.55, 0.09), i * 75);
    });
  }

  // Holding Hands Chime
  playHoldHands() {
    this.vibrate([35, 50, 35]);
    const notes = [392.00, 493.88, 587.33, 783.99];
    notes.forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.7, 0.06), i * 55);
    });
  }

  // Grand Finale Fanfare
  playStageClear() {
    this.vibrate([80, 100, 150, 100, 200]);
    const fanfare = [
      { f: 523.25, d: 0.25 },
      { f: 659.25, d: 0.25 },
      { f: 783.99, d: 0.25 },
      { f: 1046.50, d: 0.9 }
    ];
    let t = 0;
    fanfare.forEach((n) => {
      setTimeout(() => this.playBellTone(n.f, n.d + 0.4, 0.12), t);
      t += 160;
    });
  }

  vibrate(pattern) {
    if (window.navigator && window.navigator.vibrate) {
      try {
        window.navigator.vibrate(pattern);
      } catch (e) {}
    }
  }

  playChime(freq = 523) {
    this.playBellTone(freq, 0.45, 0.07);
  }

  playFanfare() {
    this.playStageClear();
  }

  toggle() {
    this.toggleMute();
    return !this.muted;
  }
}

window.SoundEngine = SoundEngine;
window.SoundManager = SoundEngine;
window.soundEngine = new SoundEngine();
