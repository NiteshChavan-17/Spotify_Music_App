import React from 'react';
import { useAudio } from '../context/AudioContext';
import { useTheme } from '../context/ThemeContext';

export const TrackTable = ({ tracks }) => {
  const { currentTrack, isPlaying, togglePlay, toggleLike, likedSongIds } = useAudio();
  const { showToast } = useTheme();

  const formatTime = (secs) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <section>
      <div className="section-header">
        <h2 className="section-title">Track Catalogue</h2>
      </div>

      <table className="track-table">
        <thead>
          <tr>
            <th style={{ width: '40px' }}>#</th>
            <th>Title</th>
            <th>Album</th>
            <th>Genre</th>
            <th style={{ textAlign: 'right' }}>Plays</th>
            <th style={{ textAlign: 'right' }}>Time</th>
            <th style={{ textAlign: 'right' }}></th>
          </tr>
        </thead>
        <tbody>
          {tracks.map((track, idx) => {
            const isCurrent = currentTrack?.id === track.id;
            const isThisPlaying = isCurrent && isPlaying;
            const isLiked = likedSongIds.includes(track.id);

            return (
              <tr
                key={track.id}
                className={`track-row ${isThisPlaying ? 'playing' : ''}`}
                onClick={() => togglePlay(track.id)}
              >
                <td className="track-index-col">
                  {isThisPlaying ? (
                    <div className="eq-bars">
                      <div className="eq-bar"></div>
                      <div className="eq-bar"></div>
                      <div className="eq-bar"></div>
                    </div>
                  ) : (
                    idx + 1
                  )}
                </td>
                <td className="track-title-col">
                  <img className="track-thumb" src={track.cover} alt={track.title} loading="lazy" />
                  <div className="track-title-block">
                    <span className="track-title-text">{track.title}</span>
                    <span className="track-artist-text">{track.artist}</span>
                  </div>
                </td>
                <td className="track-album-col">{track.album}</td>
                <td><span className="genre-tag-sm">{track.genre}</span></td>
                <td style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: '12px' }}>{track.plays}</td>
                <td className="track-time-col">{formatTime(track.duration)}</td>
                <td className="track-actions-col">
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
};
