import React from 'react';
import { useAudio } from '../context/AudioContext';
import { useTheme } from '../context/ThemeContext';

export const SongCard = ({ track }) => {
  const { currentTrack, isPlaying, togglePlay, toggleLike, likedSongIds } = useAudio();
  const { showToast } = useTheme();

  const isCurrent = currentTrack?.id === track.id;
  const isThisPlaying = isCurrent && isPlaying;
  const isLiked = likedSongIds.includes(track.id);

  return (
    <div
      className={`song-card ${isThisPlaying ? 'playing' : ''}`}
      onClick={() => togglePlay(track.id)}
    >
      <div className="song-cover-box">
        <img src={track.cover} alt={track.title} loading="lazy" />
        <button
          className="card-play-btn"
          aria-label={`Play ${track.title}`}
          onClick={(e) => {
            e.stopPropagation();
            togglePlay(track.id);
          }}
        >
          {isThisPlaying ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          )}
        </button>
      </div>

      <div className="song-card-info">
        <span className="song-card-title">{track.title}</span>
        <span className="song-card-artist">{track.artist}</span>
        <div className="song-card-footer">
          <span className="genre-tag-sm">{track.genre}</span>
          <button
            className={`btn-like ${isLiked ? 'liked' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleLike(track.id);
              showToast(isLiked ? 'Removed from Liked Songs' : 'Added to Liked Songs');
            }}
          >
            {isLiked ? '♥' : '♡'}
          </button>
        </div>
      </div>
    </div>
  );
};
