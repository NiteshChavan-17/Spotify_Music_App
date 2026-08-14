import React from 'react';
import { PLAYLISTS } from '../data/songsData';
import { useAudio } from '../context/AudioContext';
import { useTheme } from '../context/ThemeContext';

export const Sidebar = () => {
  const { currentTrack } = useAudio();
  const { theme, activeGenre, activePlaylistId, setActivePlaylistId } = useTheme();

  return (
    <aside className="sidebar">
      <div className="brand-logo">
        <svg viewBox="0 0 24 24">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.492 17.305c-.215.352-.676.465-1.028.25-2.82-1.722-6.37-2.112-10.55-1.157-.403.092-.807-.16-.899-.562-.092-.403.16-.807.562-.899 4.576-1.045 8.508-.597 11.666 1.34.352.215.465.676.25 1.028zm1.465-3.257c-.27.44-.848.58-1.288.31-3.228-1.984-8.15-2.558-11.97-1.398-.496.15-1.023-.13-1.173-.626-.15-.496.13-1.023.626-1.173 4.364-1.324 9.793-.687 13.493 1.587.44.27.58.848.31 1.288zm.126-3.393c-3.87-2.298-10.25-2.51-13.96-1.383-.593.18-1.22-.16-1.4-.753-.18-.593.16-1.22.753-1.4 4.26-1.293 11.31-1.048 15.77 1.6c.53.315.705 1.004.39 1.534-.315.53-1.004.705-1.534.39z"/>
        </svg>
        <span>Spotify</span>
        <span className="brand-badge">React</span>
      </div>

      <nav className="nav-section">
        <div className={`nav-item ${!activePlaylistId ? 'active' : ''}`} onClick={() => setActivePlaylistId(null)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span>Home</span>
        </div>
        <div className="nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <span>Search & Explore</span>
        </div>
        <div className="nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          <span>Your Library</span>
        </div>
      </nav>

      <div className="sidebar-divider"></div>

      <div className="library-header">
        <span>Curated Playlists</span>
      </div>

      <div className="library-list">
        {PLAYLISTS.map(p => (
          <div
            key={p.id}
            className={`playlist-item ${activePlaylistId === p.id ? 'active' : ''}`}
            onClick={() => setActivePlaylistId(p.id)}
          >
            <img src={p.cover} alt={p.name} loading="lazy" />
            <div className="playlist-info">
              <span className="playlist-name">{p.name}</span>
              <span className="playlist-meta">{p.trackIds.length} songs • Curated</span>
            </div>
          </div>
        ))}
      </div>

      {/* User Preferences & Persistent Session Card */}
      <div className="user-status-card">
        <div className="user-status-header">
          <span className="status-dot"></span>
          <span>State Synced</span>
        </div>
        <div className="user-status-body">
          Last track: <strong>{currentTrack?.title}</strong><br/>
          Genre: <strong>{activeGenre}</strong> • Theme: <strong>{theme}</strong>
        </div>
      </div>
    </aside>
  );
};
