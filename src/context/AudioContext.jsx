import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { SONGS_DATA } from '../data/songsData';

const AudioContextInstance = createContext();

const NOTES_FREQ = {
  "C1": 32.70, "D1": 36.71, "E1": 41.20, "F1": 43.65, "G1": 48.99, "A1": 55.00, "Bb1": 58.27, "B1": 61.74,
  "C2": 65.41, "D2": 73.42, "Eb2": 77.78, "E2": 82.41, "F2": 87.31, "G2": 97.99, "A2": 110.00, "Bb2": 116.54, "B2": 123.47,
  "C3": 130.81, "D3": 146.83, "Eb3": 155.56, "E3": 164.81, "F3": 174.61, "G3": 196.00, "A3": 220.00, "Bb3": 233.08, "B3": 246.94,
  "C4": 261.63, "D4": 293.66, "Eb4": 311.13, "E4": 329.63, "F4": 349.23, "G4": 392.00, "A4": 440.00, "Bb4": 466.16, "B4": 493.88,
  "C5": 523.25, "D5": 587.33, "Eb5": 622.25, "E5": 659.25, "F5": 698.46, "G5": 783.99, "A5": 880.00, "Bb5": 932.33, "B5": 987.77
};

const CHORD_MAP = {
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
  "D4": ["D3", "F#3", "A3", "D4"]
};

export const AudioProvider = ({ children }) => {
  // State from LocalStorage
  const [currentTrackId, setCurrentTrackId] = useState(() => {
    try {
      return localStorage.getItem('spotify_last_track_id') || 'track-1';
    } catch {
      return 'track-1';
    }
  });

  const [currentTime, setCurrentTime] = useState(() => {
    try {
      return parseFloat(localStorage.getItem('spotify_last_time')) || 0;
    } catch {
      return 0;
    }
  });

  const [volume, setVolumeState] = useState(() => {
    try {
      const v = localStorage.getItem('spotify_volume');
      return v !== null ? parseFloat(v) : 0.8;
    } catch {
      return 0.8;
    }
  });

  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem('spotify_muted') === 'true';
    } catch {
      return false;
    }
  });

  const [isShuffle, setIsShuffle] = useState(() => {
    try {
      return localStorage.getItem('spotify_shuffle') === 'true';
    } catch {
      return false;
    }
  });

  const [repeatMode, setRepeatMode] = useState(() => {
    try {
      return localStorage.getItem('spotify_repeat') || 'all';
    } catch {
      return 'all';
    }
  });

  const [likedSongIds, setLikedSongIds] = useState(() => {
    try {
      const saved = localStorage.getItem('spotify_liked');
      return saved ? JSON.parse(saved) : ['track-1', 'track-4', 'track-7'];
    } catch {
      return ['track-1', 'track-4', 'track-7'];
    }
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState(() => SONGS_DATA.map(t => t.id));
  const [isVisualizerOpen, setIsVisualizerOpen] = useState(false);
  const [visualizerStyle, setVisualizerStyle] = useState('bars');
  const [isLyricsOpen, setIsLyricsOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);

  // Audio Context & Synth refs
  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const analyserRef = useRef(null);
  const playbackTimerRef = useRef(null);
  const synthTimerRef = useRef(null);
  const stepIndexRef = useRef(0);

  const currentTrack = SONGS_DATA.find(t => t.id === currentTrackId) || SONGS_DATA[0];

  // Initialize Web Audio Engine
  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContextClass();
      const masterGain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.85;

      const targetGain = isMuted ? 0 : volume;
      masterGain.gain.setValueAtTime(targetGain, ctx.currentTime);

      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      masterGainRef.current = masterGain;
      analyserRef.current = analyser;
    }

    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  }, [volume, isMuted]);

  // Persist State Changes
  useEffect(() => {
    try {
      localStorage.setItem('spotify_last_track_id', currentTrackId);
      localStorage.setItem('spotify_last_time', currentTime.toString());
      localStorage.setItem('spotify_volume', volume.toString());
      localStorage.setItem('spotify_muted', isMuted.toString());
      localStorage.setItem('spotify_shuffle', isShuffle.toString());
      localStorage.setItem('spotify_repeat', repeatMode);
      localStorage.setItem('spotify_liked', JSON.stringify(likedSongIds));
    } catch (e) {
      console.warn(e);
    }
  }, [currentTrackId, currentTime, volume, isMuted, isShuffle, repeatMode, likedSongIds]);

  // Update volume on gain node
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const g = isMuted ? 0 : volume;
      masterGainRef.current.gain.setTargetAtTime(g, audioCtxRef.current.currentTime, 0.05);
    }
  }, [volume, isMuted]);

  // Sound Synth Helpers
  const triggerMusicalStep = useCallback(() => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'suspended') return;
    const now = audioCtxRef.current.currentTime;
    const track = currentTrack;
    if (!track) return;

    const chordList = track.chords || ["C4", "G4", "Am4", "F4"];
    const chordIndex = Math.floor(stepIndexRef.current / 4) % chordList.length;
    const currentChordName = chordList[chordIndex];
    const notesInChord = CHORD_MAP[currentChordName] || ["C4", "E4", "G4", "C5"];

    // 1. Kick on 0, 4, 8, 12
    if (stepIndexRef.current % 4 === 0) {
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.35);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(masterGainRef.current);
      osc.start(now);
      osc.stop(now + 0.36);
    }

    // 2. Snare on 4, 12
    if (stepIndexRef.current === 4 || stepIndexRef.current === 12) {
      const bufferSize = audioCtxRef.current.sampleRate * 0.12;
      const buffer = audioCtxRef.current.createBuffer(1, bufferSize, audioCtxRef.current.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const node = audioCtxRef.current.createBufferSource();
      node.buffer = buffer;
      const filter = audioCtxRef.current.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1000, now);
      const gain = audioCtxRef.current.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      node.connect(filter);
      filter.connect(gain);
      gain.connect(masterGainRef.current);
      node.start(now);
      node.stop(now + 0.13);
    }

    // 3. Lead synth melody
    const noteToPlay = notesInChord[stepIndexRef.current % notesInChord.length];
    const freq = NOTES_FREQ[noteToPlay] || 440;
    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();
    osc.type = track.waveformType || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(masterGainRef.current);
    osc.start(now);
    osc.stop(now + 0.4);
  }, [currentTrack]);

  // Timers & Playback Loops
  const stopTimers = useCallback(() => {
    if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    if (synthTimerRef.current) clearInterval(synthTimerRef.current);
    playbackTimerRef.current = null;
    synthTimerRef.current = null;
  }, []);

  const nextTrack = useCallback(() => {
    let nextIndex;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      const currentIndex = queue.indexOf(currentTrackId);
      nextIndex = (currentIndex + 1) % queue.length;
    }
    const nextId = queue[nextIndex] || SONGS_DATA[0].id;
    setCurrentTime(0);
    setCurrentTrackId(nextId);
  }, [isShuffle, queue, currentTrackId]);

  const prevTrack = useCallback(() => {
    if (currentTime > 3) {
      setCurrentTime(0);
      return;
    }
    const currentIndex = queue.indexOf(currentTrackId);
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    const prevId = queue[prevIndex] || SONGS_DATA[0].id;
    setCurrentTime(0);
    setCurrentTrackId(prevId);
  }, [currentTime, queue, currentTrackId]);

  const startPlayback = useCallback(() => {
    initAudio();
    setIsPlaying(true);
    stopTimers();

    // Progress Timer
    playbackTimerRef.current = setInterval(() => {
      setCurrentTime(prev => {
        const next = prev + 0.5;
        if (next >= currentTrack.duration) {
          if (repeatMode === 'one') {
            return 0;
          } else if (repeatMode === 'all') {
            nextTrack();
            return 0;
          } else {
            setIsPlaying(false);
            return 0;
          }
        }
        return next;
      });
    }, 500);

    // Synth Beat Loop
    const bpm = currentTrack.bpm || 110;
    const stepIntervalMs = (60 / bpm) * 1000 / 2;
    synthTimerRef.current = setInterval(() => {
      triggerMusicalStep();
      stepIndexRef.current = (stepIndexRef.current + 1) % 16;
    }, stepIntervalMs);
  }, [initAudio, stopTimers, currentTrack, repeatMode, nextTrack, triggerMusicalStep]);

  const pausePlayback = useCallback(() => {
    setIsPlaying(false);
    stopTimers();
  }, [stopTimers]);

  const togglePlay = useCallback((trackId = null) => {
    if (trackId && trackId !== currentTrackId) {
      setCurrentTime(0);
      setCurrentTrackId(trackId);
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      pausePlayback();
    } else {
      startPlayback();
    }
  }, [currentTrackId, isPlaying, pausePlayback, startPlayback]);

  // Restart timers if currentTrackId changes while playing
  useEffect(() => {
    if (isPlaying) {
      startPlayback();
    }
    return () => stopTimers();
  }, [currentTrackId, isPlaying, startPlayback, stopTimers]);

  const seek = (time) => {
    const clamped = Math.max(0, Math.min(time, currentTrack.duration));
    setCurrentTime(clamped);
  };

  const setVolume = (val) => {
    setVolumeState(Math.max(0, Math.min(1, val)));
  };

  const toggleMute = () => {
    setIsMuted(prev => !prev);
  };

  const toggleLike = (trackId) => {
    setLikedSongIds(prev => {
      if (prev.includes(trackId)) {
        return prev.filter(id => id !== trackId);
      } else {
        return [...prev, trackId];
      }
    });
  };

  const getFrequencyData = () => {
    if (!analyserRef.current) return new Uint8Array(64);
    const data = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(data);
    return data;
  };

  return (
    <AudioContextInstance.Provider value={{
      currentTrack,
      currentTrackId,
      isPlaying,
      currentTime,
      duration: currentTrack.duration,
      volume,
      isMuted,
      isShuffle,
      setIsShuffle,
      repeatMode,
      setRepeatMode,
      likedSongIds,
      queue,
      setQueue,
      togglePlay,
      pausePlayback,
      startPlayback,
      seek,
      setVolume,
      toggleMute,
      toggleLike,
      nextTrack,
      prevTrack,
      isVisualizerOpen,
      setIsVisualizerOpen,
      visualizerStyle,
      setVisualizerStyle,
      isLyricsOpen,
      setIsLyricsOpen,
      isQueueOpen,
      setIsQueueOpen,
      getFrequencyData
    }}>
      {children}
    </AudioContextInstance.Provider>
  );
};

export const useAudio = () => useContext(AudioContextInstance);
