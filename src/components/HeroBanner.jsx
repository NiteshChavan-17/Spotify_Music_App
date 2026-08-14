import React from 'react';
import { useAudio } from '../context/AudioContext';
import { useTheme } from '../context/ThemeContext';

export const HeroBanner = ({ featuredTrack }) => {
  const { currentTrack, isPlaying, togglePlay, toggleLike, likedSongIds } = useAudio();
  const { activeGenre, showToast } = useTheme();

  if (!featuredTrack) return null;
  const isThisPlaying = currentTrack?.id === featuredTrack.id && isPlaying;
  const isLiked = likedSongIds.includes(featuredTrack.id);

  return (
    <section className="hero-banner" style={{ borderLeft: `4px solid ${featuredTrack.accentColor}` }}>
      <div className="hero-info">
        <span className="hero-tag">Featured in {activeGenre === 'all' ? 'Global Top 50' : activeGenre}</span>
        <h1 className="hero-title">{featuredTrack.title}</h1>
        <p className="hero-desc">
          Experience the ultimate sonic journey by {featuredTrack.artist} from the album "{featuredTrack.album}". Mastered in dynamic 3D binaural audio.
        </p>
        <div className="hero-actions">
          <button className="btn-primary-play" onClick={() => togglePlay(featuredTrack.id)}>
            {isThisPlaying ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
            )}
            <span>{isThisPlaying ? 'Pause Track' : 'Play Now'}</span>
          </button>
          <button
            className="btn-secondary-action"
            onClick={() => {
              toggleLike(featuredTrack.id);
              showToast(isLiked ? 'Removed from Liked Songs' : 'Added to Liked Songs');
            }}
          >
            {isLiked ? '♥ In Your Favorites' : '♡ Add to Favorites'}
          </button>
        </div>
      </div>
      <div className="hero-cover-wrap">
        <img src={featuredTrack.cover} alt={featuredTrack.title} />
      </div>
    </section>
  );
};
