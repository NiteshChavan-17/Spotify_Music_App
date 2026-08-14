import React, { useEffect, useRef } from 'react';
import { useAudio } from '../context/AudioContext';

export const LyricsOverlay = () => {
  const { currentTrack, currentTime, isLyricsOpen, setIsLyricsOpen, seek } = useAudio();
  const activeLineRef = useRef(null);

  useEffect(() => {
    if (activeLineRef.current && isLyricsOpen) {
      activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentTime, isLyricsOpen]);

  if (!isLyricsOpen || !currentTrack) return null;

  const lyrics = currentTrack.lyrics || [{ time: 0, text: "Lyrics unavailable for this track." }];

  // Find active line
  let activeIndex = 0;
  lyrics.forEach((line, idx) => {
    if (currentTime >= line.time) {
      activeIndex = idx;
    }
  });

  return (
    <div className="lyrics-overlay">
      <div className="visualizer-top">
        <div className="visualizer-title">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
          <span>Synchronized Karaoke Lyrics</span>
        </div>
        <button
          className="icon-pill-btn"
          onClick={() => setIsLyricsOpen(false)}
          title="Close Lyrics"
        >
          ✕
        </button>
      </div>

      <div className="lyrics-content">
        <div className="lyrics-album-side">
          <img src={currentTrack.cover} alt={currentTrack.title} />
          <h2 style={{ fontSize: '24px', fontWeight: 800 }}>{currentTrack.title}</h2>
          <span style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>{currentTrack.artist}</span>
        </div>

        <div className="lyrics-stream-side">
          {lyrics.map((line, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={idx}
                ref={isActive ? activeLineRef : null}
                className={`lyric-line ${isActive ? 'active' : ''}`}
                onClick={() => seek(line.time)}
              >
                {line.text}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
