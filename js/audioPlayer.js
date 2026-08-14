/**
 * Spotify App - Global Audio Engine
 * High-performance Web Audio Synthesis + Analyser for Real-Time Music & Visualizer.
 */

class GlobalAudioEngine {
  constructor() {
    this.audioCtx = null;
    this.masterGain = null;
    this.analyser = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 0;
    this.currentTrack = null;
    this.playbackTimer = null;
    this.synthLoopTimer = null;
    this.stepIndex = 0;
    this.lastTickTime = 0;

    // Note frequencies table
    this.notesFreq = {
      "C1": 32.70, "D1": 36.71, "E1": 41.20, "F1": 43.65, "G1": 48.99, "A1": 55.00, "Bb1": 58.27, "B1": 61.74,
      "C2": 65.41, "D2": 73.42, "Eb2": 77.78, "E2": 82.41, "F2": 87.31, "G2": 97.99, "A2": 110.00, "Bb2": 116.54, "B2": 123.47,
      "C3": 130.81, "D3": 146.83, "Eb3": 155.56, "E3": 164.81, "F3": 174.61, "G3": 196.00, "A3": 220.00, "Bb3": 233.08, "B3": 246.94,
      "C4": 261.63, "D4": 293.66, "Eb4": 311.13, "E4": 329.63, "F4": 349.23, "G4": 392.00, "A4": 440.00, "Bb4": 466.16, "B4": 493.88,
      "C5": 523.25, "D5": 587.33, "Eb5": 622.25, "E5": 659.25, "F5": 698.46, "G5": 783.99, "A5": 880.00, "Bb5": 932.33, "B5": 987.77,
      "C6": 1046.50
    };

    // Chord definition map
    this.chordMap = {
      "C4": ["C4", "E4", "G4", "C5"],
      "G4": ["G3", "B3", "D4", "G4"],
      "Am4": ["A3", "C4", "E4", "A4"],
      "F4": ["F3", "A3", "C4", "F4"],
      "Fmaj7": ["F3", "A3", "C4", "E4"],
      "Em7": ["E3", "G3", "B3", "D4"],
      "Dm7": ["D3", "F3", "A3", "C4"],
      "Cmaj7": ["C3", "E3", "G3", "B3"],
      "Dm": ["D3", "F3", "A3", "D4"],
      "Bb": ["Bb3", "D4", "F4", "Bb4"],
      "F": ["F3", "A3", "C4", "F4"],
      "C": ["C3", "E3", "G3", "C4"],
      "Ebmaj7": ["Eb3", "G3", "Bb3", "D4"],
      "Cm7": ["C3", "Eb3", "G3", "Bb3"],
      "Fm7": ["F3", "Ab3", "C4", "Eb4"],
      "Bb7": ["Bb3", "D4", "F4", "Ab4"],
      "E4": ["E3", "G#3", "B3", "E4"],
      "E5": ["E3", "B3", "E4", "G4"],
      "G5": ["G3", "D4", "G4", "B4"],
      "A5": ["A3", "E4", "A4", "C5"],
      "C5": ["C4", "G4", "C5", "E5"],
      "Gmaj7": ["G3", "B3", "D4", "F#4"],
      "Bm7": ["B3", "D4", "F#4", "A4"],
      "D7": ["D3", "F#3", "A3", "C4"],
      "Am": ["A3", "C4", "E4", "A4"],
      "G": ["G3", "B3", "D4", "G4"],
      "Em": ["E3", "G3", "B3", "E4"],
      "B7": ["B3", "D#4", "F#4", "A4"],
      "Bb3": ["Bb3", "D4", "F4", "Bb4"],
      "D4": ["D3", "F#3", "A3", "D4"],
      "B4": ["B3", "D#4", "F#4", "B4"],
      "C4": ["C3", "E3", "G3", "C4"],
      "A4": ["A3", "C#4", "E4", "A4"],
      "Eb4": ["Eb3", "G3", "Bb3", "Eb4"]
    };
  }

  initAudioContext() {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioCtxClass();

      // Master Gain
      this.masterGain = this.audioCtx.createGain();
      const currentVol = state.get('isMuted') ? 0 : state.get('volume');
      this.masterGain.gain.setValueAtTime(currentVol, this.audioCtx.currentTime);

      // Realtime Analyser for Visualizer
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.85;

      // Master connections
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  loadTrack(trackId, startTime = 0) {
    const track = SONGS_DATA.find(t => t.id === trackId) || SONGS_DATA[0];
    this.currentTrack = track;
    this.duration = track.duration;
    this.currentTime = Math.min(startTime, track.duration);

    state.update({
      currentTrackId: track.id,
      lastPlayedTime: this.currentTime
    });

    state.emit('trackLoaded', track);
    state.emit('timeUpdate', { currentTime: this.currentTime, duration: this.duration });
  }

  play(trackId = null) {
    this.initAudioContext();

    if (trackId && (!this.currentTrack || this.currentTrack.id !== trackId)) {
      this.currentTime = 0;
      this.loadTrack(trackId, 0);
    } else if (!this.currentTrack) {
      this.loadTrack(state.get('currentTrackId') || 'track-1', state.get('lastPlayedTime') || 0);
    }

    this.isPlaying = true;
    this.lastTickTime = performance.now();
    state.addRecent(this.currentTrack.id);
    state.emit('playbackChange', { isPlaying: true, track: this.currentTrack });

    this.startPlaybackTimer();
    this.startSynthLoop();
  }

  pause() {
    this.isPlaying = false;
    this.stopPlaybackTimer();
    this.stopSynthLoop();
    state.set('lastPlayedTime', this.currentTime);
    state.emit('playbackChange', { isPlaying: false, track: this.currentTrack });
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  seek(targetTime) {
    this.currentTime = Math.max(0, Math.min(targetTime, this.duration));
    state.set('lastPlayedTime', this.currentTime);
    state.emit('timeUpdate', { currentTime: this.currentTime, duration: this.duration });
  }

  setVolume(vol) {
    const clamped = Math.max(0, Math.min(1, vol));
    state.set('volume', clamped);
    if (this.masterGain && this.audioCtx) {
      const actualGain = state.get('isMuted') ? 0 : clamped;
      this.masterGain.gain.setTargetAtTime(actualGain, this.audioCtx.currentTime, 0.05);
    }
    state.emit('volumeChange', { volume: clamped, isMuted: state.get('isMuted') });
  }

  toggleMute() {
    const isMuted = !state.get('isMuted');
    state.set('isMuted', isMuted);
    if (this.masterGain && this.audioCtx) {
      const targetGain = isMuted ? 0 : state.get('volume');
      this.masterGain.gain.setTargetAtTime(targetGain, this.audioCtx.currentTime, 0.05);
    }
    state.emit('volumeChange', { volume: state.get('volume'), isMuted });
  }

  nextTrack() {
    const queue = state.get('queue') || SONGS_DATA.map(t => t.id);
    let nextIndex;

    if (state.get('isShuffle')) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      const currentIndex = queue.indexOf(this.currentTrack?.id);
      nextIndex = (currentIndex + 1) % queue.length;
    }

    const nextId = queue[nextIndex];
    this.currentTime = 0;
    this.play(nextId);
  }

  prevTrack() {
    if (this.currentTime > 3) {
      this.seek(0);
      return;
    }
    const queue = state.get('queue') || SONGS_DATA.map(t => t.id);
    const currentIndex = queue.indexOf(this.currentTrack?.id);
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    const prevId = queue[prevIndex];
    this.currentTime = 0;
    this.play(prevId);
  }

  startPlaybackTimer() {
    this.stopPlaybackTimer();
    this.playbackTimer = setInterval(() => {
      if (!this.isPlaying) return;

      this.currentTime += 0.5;
      if (this.currentTime >= this.duration) {
        this.handleTrackEnded();
      } else {
        state.emit('timeUpdate', { currentTime: this.currentTime, duration: this.duration });
      }
    }, 500);
  }

  stopPlaybackTimer() {
    if (this.playbackTimer) {
      clearInterval(this.playbackTimer);
      this.playbackTimer = null;
    }
  }

  handleTrackEnded() {
    const repeatMode = state.get('repeatMode');
    if (repeatMode === 'one') {
      this.seek(0);
      this.play();
    } else if (repeatMode === 'all') {
      this.nextTrack();
    } else {
      const queue = state.get('queue');
      const currentIndex = queue.indexOf(this.currentTrack?.id);
      if (currentIndex < queue.length - 1) {
        this.nextTrack();
      } else {
        this.pause();
        this.seek(0);
      }
    }
  }

  // --- Real-time Synthesizer & Melodic Harmony generator ---
  startSynthLoop() {
    this.stopSynthLoop();
    if (!this.currentTrack) return;

    const bpm = this.currentTrack.bpm || 100;
    const intervalMs = (60 / bpm) * 1000 / 2; // Eighth note step

    this.synthLoopTimer = setInterval(() => {
      if (!this.isPlaying || !this.audioCtx) return;
      this.triggerMusicalStep();
      this.stepIndex = (this.stepIndex + 1) % 16;
    }, intervalMs);
  }

  stopSynthLoop() {
    if (this.synthLoopTimer) {
      clearInterval(this.synthLoopTimer);
      this.synthLoopTimer = null;
    }
  }

  getFrequency(noteName) {
    if (!noteName) return 440;
    if (this.notesFreq[noteName]) return this.notesFreq[noteName];
    return 440;
  }

  triggerMusicalStep() {
    if (!this.audioCtx || this.audioCtx.state === 'suspended') return;
    const now = this.audioCtx.currentTime;
    const track = this.currentTrack;
    if (!track) return;

    const chordList = track.chords || ["C4", "G4", "Am4", "F4"];
    const chordIndex = Math.floor(this.stepIndex / 4) % chordList.length;
    const currentChordName = chordList[chordIndex];
    const notesInChord = this.chordMap[currentChordName] || ["C4", "E4", "G4", "C5"];

    // 1. Kick / Bass Pulse on beats 0, 4, 8, 12
    if (this.stepIndex % 4 === 0) {
      this.synthesizeKick(now);
      this.synthesizeBass(notesInChord[0], now, 0.45);
    }

    // 2. Snare / Clack on beats 4, 12
    if (this.stepIndex === 4 || this.stepIndex === 12) {
      this.synthesizeSnare(now);
    }

    // 3. Hi-Hat on offbeats
    if (this.stepIndex % 2 === 1) {
      this.synthesizeHiHat(now);
    }

    // 4. Arpeggiated melody note based on step
    const noteToPlay = notesInChord[this.stepIndex % notesInChord.length];
    this.synthesizeLead(noteToPlay, now, track.waveformType || 'sine');
  }

  synthesizeKick(time) {
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.35);

    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.36);
  }

  synthesizeSnare(time) {
    const node = this.audioCtx.createBufferSource();
    const bufferSize = this.audioCtx.sampleRate * 0.15;
    const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    node.buffer = buffer;

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1000, time);

    const gain = this.audioCtx.createGain();
    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

    node.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    node.start(time);
    node.stop(time + 0.16);
  }

  synthesizeHiHat(time) {
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(8000 + Math.random() * 2000, time);

    gain.gain.setValueAtTime(0.06, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.06);
  }

  synthesizeBass(noteName, time, duration = 0.35) {
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const freq = this.getFrequency(noteName) / 2; // lower octave for bass

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  synthesizeLead(noteName, time, waveType = 'sine') {
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const freq = this.getFrequency(noteName);

    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, time);

    // Warm filter
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);

    gain.gain.setValueAtTime(0.12, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.45);
  }

  getFrequencyData() {
    if (!this.analyser) {
      return new Uint8Array(64);
    }
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }
}

const audioPlayer = new GlobalAudioEngine();
