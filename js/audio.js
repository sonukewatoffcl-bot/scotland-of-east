// ===================================================================
// AUDIO ENGINE: Procedural Web Audio Synth for Couple's Game
// Zero external asset dependencies - works instantly on all mobile browsers!
// ===================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.harmonyStep = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.startRomanticBGM();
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
          this.playBellTone(freq, 2.2, 0.04);
        }, idx * 220);
      });
    };

    playChord();
    this.bgmTimer = setInterval(playChord, 3800);
  }

  playBellTone(freq, duration = 1.0, volume = 0.1) {
    if (this.muted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  // Heart Collected Sound (Upward romantic twinkle)
  playHeartCollect() {
    this.vibrate(35);
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.45, 0.08), i * 70);
    });
  }

  // Holding Hands Sound (warm harp strum)
  playHoldHands() {
    this.vibrate([40, 60, 40]);
    const notes = [392.00, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((f, i) => {
      setTimeout(() => this.playBellTone(f, 0.8, 0.07), i * 60);
    });
  }

  // Footstep Sound (subtle soft plink)
  playFootstep() {
    if (this.muted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + Math.random() * 40, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.09);
    } catch (e) {}
  }

  // Stage Clear Fanfare
  playStageClear() {
    this.vibrate([80, 100, 150, 100, 200]);
    const fanfare = [
      { f: 523.25, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 783.99, d: 0.2 },
      { f: 1046.50, d: 0.8 }
    ];
    let time = 0;
    fanfare.forEach((n) => {
      setTimeout(() => this.playBellTone(n.f, n.d + 0.4, 0.14), time);
      time += 180;
    });
  }

  // Mobile Haptic Feedback helper
  vibrate(pattern) {
    if (window.navigator && window.navigator.vibrate) {
      try {
        window.navigator.vibrate(pattern);
      } catch (e) {}
    }
  }

  playChime(freq = 523) {
    this.playHeartCollect();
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

