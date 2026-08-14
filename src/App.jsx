import React, { useEffect } from 'react';
import { SONGS_DATA, PLAYLISTS } from './data/songsData';
import { useAudio } from './context/AudioContext';
import { useTheme } from './context/ThemeContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { GenreFilter } from './components/GenreFilter';
import { HeroBanner } from './components/HeroBanner';
import { SongCard } from './components/SongCard';
import { TrackTable } from './components/TrackTable';
import { PlayerBar } from './components/PlayerBar';
import { VisualizerOverlay } from './components/VisualizerOverlay';
import { LyricsOverlay } from './components/LyricsOverlay';
import { QueueDrawer } from './components/QueueDrawer';
import { Toast } from './components/Toast';

export const App = () => {
  const { currentTrack, togglePlay, seek, currentTime, setVolume, volume } = useAudio();
  const { activeGenre, searchQuery, activePlaylistId } = useTheme();

  // Filter songs based on genre, playlist, and search
  let filteredTracks = SONGS_DATA;

  if (activePlaylistId) {
    const pl = PLAYLISTS.find(p => p.id === activePlaylistId);
    if (pl) {
      filteredTracks = SONGS_DATA.filter(t => pl.trackIds.includes(t.id));
    }
  } else if (activeGenre && activeGenre !== 'all') {
    filteredTracks = filteredTracks.filter(t => t.genre.toLowerCase() === activeGenre.toLowerCase());
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    filteredTracks = filteredTracks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q)
    );
  }

  const featuredTrack = filteredTracks[0] || SONGS_DATA[0];

  // Keyboard Hotkeys
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        seek(currentTime + 5);
      } else if (e.code === 'ArrowLeft') {
        seek(currentTime - 5);
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        setVolume(volume + 0.05);
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        setVolume(volume - 0.05);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, seek, currentTime, setVolume, volume]);

  return (
    <div className="app-root">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="main-content">
        {/* Dynamic ambient glow */}
        <div
          className="ambient-glow-layer"
          style={{
            background: `radial-gradient(circle at 50% -20%, ${featuredTrack?.accentColor || '#1ed760'} 0%, transparent 75%)`
          }}
        ></div>

        {/* Top Header */}
        <Header />

        {/* View Content */}
        <div className="view-content">
          {/* Genre Filter Pills */}
          <GenreFilter />

          {/* Hero Featured Track Banner */}
          <HeroBanner featuredTrack={featuredTrack} />

          {/* Popular Tracks Grid */}
          <section>
            <div className="section-header">
              <div>
                <h2 className="section-title">
                  {searchQuery ? `Search Results for "${searchQuery}"` : (activeGenre === 'all' ? 'Popular & Trending' : `${activeGenre} Spotlight`)}
                </h2>
                <span className="section-subtitle">{filteredTracks.length} tracks available in high-fidelity audio</span>
              </div>
            </div>

            <div className="songs-grid">
              {filteredTracks.map(track => (
                <SongCard key={track.id} track={track} />
              ))}
            </div>
          </section>

          {/* Catalogue Table */}
          <TrackTable tracks={filteredTracks} />
        </div>
      </main>

      {/* Persistent Global Player Bar */}
      <PlayerBar />

      {/* Overlays & Drawers */}
      <VisualizerOverlay />
      <LyricsOverlay />
      <QueueDrawer />
      <Toast />
    </div>
  );
};
