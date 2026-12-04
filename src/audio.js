// Procedural 1993 CPS-1 Arcade Web Audio Synthesizer & BGM Sequencer

class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.currentTrack = null;
    this.masterGain = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? 0.32 : 0;
    this.masterGain.connect(this.ctx.destination);
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(on ? 0.32 : 0, this.ctx.currentTime, 0.02);
    }
    if (!on) {
      this.stopBgm();
    } else if (this.currentTrack) {
      this.playBgm(this.currentTrack);
    }
  }

  _noiseBuffer(duration = 0.25) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  _tone(freq, dur, type = 'square', vol = 0.25, slideTo = null, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  _noise(dur, vol = 0.3, filterFreq = 1200, filterType = 'bandpass', delay = 0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(dur);
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  play(sfx) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    switch (sfx) {
      case 'coin':
        this._tone(987.77, 0.09, 'square', 0.28);
        this._tone(1318.51, 0.28, 'square', 0.28, null, 0.08);
        break;
      case 'select':
        this._tone(520, 0.06, 'square', 0.2, 740);
        break;
      case 'hitLight':
        this._noise(0.07, 0.38, 1600, 'bandpass');
        this._tone(210, 0.07, 'triangle', 0.35, 75);
        break;
      case 'hitHeavy':
        this._noise(0.14, 0.55, 950, 'lowpass');
        this._tone(160, 0.14, 'sawtooth', 0.42, 42);
        this._tone(320, 0.06, 'square', 0.22, 110);
        break;
      case 'ko':
        this._noise(0.24, 0.55, 700, 'lowpass');
        this._tone(240, 0.28, 'sawtooth', 0.35, 38);
        this._tone(130, 0.32, 'triangle', 0.38, 32, 0.05);
        break;
      case 'playerHurt':
        this._noise(0.12, 0.42, 600, 'lowpass');
        this._tone(190, 0.18, 'sawtooth', 0.32, 75);
        break;
      case 'jump':
        this._tone(220, 0.12, 'triangle', 0.22, 520);
        break;
      case 'dash':
        this._noise(0.12, 0.25, 2200, 'highpass');
        this._tone(340, 0.1, 'sawtooth', 0.16, 620);
        break;
      case 'special':
        this._noise(0.28, 0.5, 1400, 'bandpass');
        this._tone(260, 0.16, 'sawtooth', 0.34, 720);
        this._tone(540, 0.26, 'square', 0.26, 140, 0.1);
        break;
      case 'shotgun':
        this._noise(0.22, 0.65, 1100, 'lowpass');
        this._tone(140, 0.18, 'sawtooth', 0.45, 35);
        break;
      case 'smg':
        this._noise(0.06, 0.35, 2400, 'bandpass');
        this._tone(300, 0.05, 'square', 0.22, 110);
        break;
      case 'explode':
        this._noise(0.45, 0.72, 420, 'lowpass');
        this._tone(110, 0.42, 'sawtooth', 0.45, 26);
        break;
      case 'crateBreak':
        this._noise(0.16, 0.42, 1250, 'bandpass');
        this._tone(180, 0.11, 'square', 0.22, 65);
        break;
      case 'pickupFood':
        this._tone(523.25, 0.08, 'triangle', 0.28);
        this._tone(659.25, 0.08, 'triangle', 0.28, null, 0.07);
        this._tone(783.99, 0.16, 'triangle', 0.3, null, 0.14);
        break;
      case 'pickupWeapon':
        this._tone(440, 0.07, 'square', 0.24, 660);
        this._tone(880, 0.12, 'square', 0.22, null, 0.06);
        break;
      case 'pickupTreasure':
        this._tone(784, 0.07, 'square', 0.24);
        this._tone(1046.5, 0.07, 'square', 0.24, null, 0.06);
        this._tone(1567.98, 0.18, 'square', 0.24, null, 0.12);
        break;
      case 'goArrow':
        this._tone(587.33, 0.09, 'sawtooth', 0.22);
        this._tone(880, 0.16, 'sawtooth', 0.24, null, 0.1);
        break;
      case 'bossWarning':
        for (let i = 0; i < 3; i++) {
          this._tone(440, 0.16, 'sawtooth', 0.28, 310, i * 0.26);
        }
        break;
      case 'dinoRoar':
        this._noise(0.35, 0.48, 850, 'bandpass');
        this._tone(210, 0.36, 'sawtooth', 0.38, 65);
        this._tone(165, 0.34, 'square', 0.24, 52, 0.04);
        break;
      case 'carHorn':
        this._tone(349.23, 0.22, 'sawtooth', 0.28);
        this._tone(440, 0.22, 'sawtooth', 0.24);
        this._noise(0.45, 0.32, 500, 'lowpass', 0.15);
        break;
      case 'stageClear': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => {
          this._tone(n, idx === 3 ? 0.38 : 0.11, 'square', 0.25, null, idx * 0.11);
        });
        break;
      }
    }
  }

  playBgm(trackName) {
    this.currentTrack = trackName;
    this.stopBgm();
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const tracks = {
      stage1: {
        tempo: 138,
        bass: [110, 110, 130.8, 146.8, 110, 110, 164.8, 146.8, 98, 98, 110, 130.8, 146.8, 130.8, 110, 98],
        lead: [440, 0, 523.2, 587.3, 659.2, 0, 587.3, 523.2, 392, 0, 440, 523.2, 587.3, 523.2, 440, 0],
      },
      stage2: {
        tempo: 148,
        bass: [82.4, 82.4, 98, 110, 82.4, 82.4, 123.5, 110, 73.4, 73.4, 82.4, 98, 110, 98, 82.4, 73.4],
        lead: [329.6, 392, 440, 0, 493.9, 440, 392, 329.6, 293.7, 329.6, 392, 0, 440, 392, 329.6, 0],
      },
      stage3: {
        tempo: 152,
        bass: [73.4, 73.4, 87.3, 98, 110, 98, 87.3, 73.4, 65.4, 65.4, 73.4, 87.3, 98, 87.3, 73.4, 65.4],
        lead: [293.7, 0, 349.2, 440, 466.2, 440, 349.2, 0, 261.6, 0, 293.7, 349.2, 440, 349.2, 293.7, 0],
      },
      boss: {
        tempo: 164,
        bass: [92.5, 92.5, 110, 92.5, 123.5, 92.5, 110, 82.4, 92.5, 92.5, 138.6, 123.5, 110, 98, 92.5, 82.4],
        lead: [370, 440, 493.9, 554.4, 493.9, 440, 370, 329.6, 370, 0, 554.4, 493.9, 440, 392, 370, 0],
      },
    };

    const t = tracks[trackName] || tracks.stage1;
    const stepMs = (60 / t.tempo / 2) * 1000;
    this.bgmStep = 0;

    this.bgmTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const idx = this.bgmStep % t.bass.length;
      const bassNote = t.bass[idx];
      const leadNote = t.lead[idx];

      // Driving FM-style bass
      if (bassNote > 0) {
        this._tone(bassNote, 0.12, 'sawtooth', 0.11);
      }
      // Synth lead melody
      if (leadNote > 0) {
        this._tone(leadNote, 0.14, 'square', 0.075);
      }
      // Arcade drums (kick on 0,4,8,12; snare on 2,6,10,14; hat on odd)
      if (idx % 4 === 0) {
        this._tone(110, 0.08, 'triangle', 0.16, 40);
      } else if (idx % 4 === 2) {
        this._noise(0.06, 0.11, 1800, 'highpass');
      } else {
        this._noise(0.025, 0.045, 5500, 'highpass');
      }
      this.bgmStep++;
    }, stepMs);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  // Fully stop music and forget the track (so toggling sound on menus stays silent).
  clearBgm() {
    this.stopBgm();
    this.currentTrack = null;
    this.suspendedTrack = null;
  }

  // Pause music (pause menu / continue screen) and remember the track to resume later.
  pauseBgm() {
    if (this.currentTrack) this.suspendedTrack = this.currentTrack;
    this.stopBgm();
    this.currentTrack = null;
  }

  resumeBgm() {
    const track = this.suspendedTrack;
    this.suspendedTrack = null;
    if (track) this.playBgm(track);
  }
}

export const audio = new ArcadeAudio();
