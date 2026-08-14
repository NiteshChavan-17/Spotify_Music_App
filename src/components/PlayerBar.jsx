import React, { useRef } from 'react';
import { useAudio } from '../context/AudioContext';
import { useTheme } from '../context/ThemeContext';

export const PlayerBar = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    setIsShuffle,
    repeatMode,
    setRepeatMode,
    likedSongIds,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    toggleLike,
    nextTrack,
    prevTrack,
    isVisualizerOpen,
    setIsVisualizerOpen,
    isLyricsOpen,
    setIsLyricsOpen,
    isQueueOpen,
    setIsQueueOpen
  } = useAudio();

  const { showToast } = useTheme();
  const scrubberRef = useRef(null);
  const volumeRef = useRef(null);

  const formatTime = (secs) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPct = duration ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const volumePct = isMuted ? 0 : volume * 100;
  const isLiked = currentTrack && likedSongIds.includes(currentTrack.id);

  // Scrubber Seek
  const handleScrubberClick = (e) => {
    if (!scrubberRef.current || !duration) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const target = (clickX / rect.width) * duration;
    seek(target);
  };

  // Volume Change
  const handleVolumeClick = (e) => {
    if (!volumeRef.current) return;
    const rect = volumeRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setVolume(clickX / rect.width);
  };

  const cycleRepeat = () => {
    const next = repeatMode === 'off' ? 'all' : (repeatMode === 'all' ? 'one' : 'off');
    setRepeatMode(next);
    showToast(`Repeat mode: ${next.toUpperCase()}`);
  };

  const toggleShuffle = () => {
    const next = !isShuffle;
    setIsShuffle(next);
    showToast(next ? 'Shuffle: ON' : 'Shuffle: OFF');
  };

  if (!currentTrack) return null;

  return (
    <footer className="bottom-player">
      {/* Left: Track metadata */}
      <div className="player-left">
        <div className="player-thumb-wrap" onClick={() => setIsLyricsOpen(true)}>
          <img src={currentTrack.cover} alt={currentTrack.title} />
        </div>
        <div className="player-meta">
          <span className="player-track-title">{currentTrack.title}</span>
          <span className="player-track-artist">{currentTrack.artist}</span>
        </div>
        <button
          className={`btn-like ${isLiked ? 'liked' : ''}`}
          onClick={() => {
            toggleLike(currentTrack.id);
            showToast(isLiked ? 'Removed from Liked Songs' : 'Added to Liked Songs');
          }}
        >
          {isLiked ? '♥' : '♡'}
        </button>
      </div>

      {/* Center: Controls & Scrubber */}
      <div className="player-center">
        <div className="player-controls">
          <button
            className={`btn-ctrl ${isShuffle ? 'active' : ''}`}
            title="Shuffle"
            onClick={toggleShuffle}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
          </button>
          <button className="btn-ctrl" title="Previous Track" onClick={prevTrack}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2"/></svg>
          </button>
          <button
            className="btn-play-pause-main"
            title="Play or Pause"
            onClick={() => togglePlay()}
          >
            {isPlaying ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
            )}
          </button>
          <button className="btn-ctrl" title="Next Track" onClick={nextTrack}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2"/></svg>
          </button>
          <button
            className={`btn-ctrl ${repeatMode !== 'off' ? 'active' : ''}`}
            title={`Repeat: ${repeatMode.toUpperCase()}`}
            onClick={cycleRepeat}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
          </button>
        </div>

        <div className="progress-bar-container">
          <span className="time-stamp">{formatTime(currentTime)}</span>
          <div
            className="scrubber-track"
            ref={scrubberRef}
            onClick={handleScrubberClick}
          >
            <div className="scrubber-fill" style={{ width: `${progressPct}%` }}></div>
            <div className="scrubber-thumb" style={{ left: `${progressPct}%` }}></div>
          </div>
          <span className="time-stamp">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Extra Buttons & Volume */}
      <div className="player-right">
        <button
          className={`icon-pill-btn ${isLyricsOpen ? 'active' : ''}`}
          title="Synchronized Lyrics"
          onClick={() => setIsLyricsOpen(prev => !prev)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
        </button>
        <button
          className={`icon-pill-btn ${isVisualizerOpen ? 'active' : ''}`}
          title="Live Audio Visualizer"
          onClick={() => setIsVisualizerOpen(prev => !prev)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
        </button>
        <button
          className={`icon-pill-btn ${isQueueOpen ? 'active' : ''}`}
          title="Queue"
          onClick={() => setIsQueueOpen(prev => !prev)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
        </button>

        <div className="volume-container">
          <button onClick={toggleMute} style={{ color: 'var(--text-secondary)' }}>
            {isMuted || volume === 0 ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
            ) : volume < 0.5 ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            )}
          </button>
          <div className="volume-track" ref={volumeRef} onClick={handleVolumeClick}>
            <div className="volume-fill" style={{ width: `${volumePct}%` }}></div>
            <div className="volume-thumb" style={{ left: `${volumePct}%` }}></div>
          </div>
        </div>
      </div>
    </footer>
  );
};
