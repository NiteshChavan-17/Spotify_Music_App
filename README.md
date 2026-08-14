# Spotify Pro - React Music Application 🎵

A feature-complete, modern, high-fidelity Spotify Web Player built with **React (Vite / CRA-compatible structure)**, global state management via React Context, Web Audio API harmonic synthesis, 5 dynamic themes, persistent user preferences via `localStorage`, real-time canvas spectrum visualizer, synchronized karaoke lyrics, and smooth UI transitions.

---

## 🌟 Key Features & Implementation

### 1. Global State Management (`src/context/AudioContext.jsx` & `src/context/ThemeContext.jsx`)
- **Single Source of Truth**: Centralized React Contexts managing playback status, current track, volume, mute, shuffle, repeat, active genre, active theme, and search query.
- **Web Audio Harmonic Synthesizer**: Generates dynamic chord progressions, basslines, arpeggios, and rhythmic percussion for all tracks without relying on external broken audio URLs.
- **Full Media Controls**: Play, Pause, Next Track, Previous Track, Seek/Scrub with live countdown timestamps, Volume slider with instant mute toggle, Shuffle, and Repeat modes (Off / All / One).
- **Keyboard Shortcuts**:
  - `Space`: Play / Pause toggle
  - `ArrowLeft` / `ArrowRight`: Seek ±5 seconds
  - `ArrowUp` / `ArrowDown`: Volume up / down ±5%

### 2. Multi-Theme Switching (`src/index.css`)
- **Spotify Classic (Dark)**: Signature onyx black (`#121212`) with vibrant Spotify emerald green (`#1ed760`).
- **Clean Light**: Crisp modern porcelain daylight theme (`#f4f6f9`) with deep emerald accents.
- **Midnight Nebula**: Deep space obsidian (`#0b0c16`) with electric violet and indigo aura.
- **Emerald Luxe**: Velvet forest green (`#071510`) with gold and mint accents.
- **Cyberpunk 2099**: High-contrast dark synth with electric cyan (`#06b6d4`) and hot pink (`#ec4899`).

### 3. Persistent User State (`localStorage`)
- Preserves all preferences across browser reloads:
  - **Selected Theme**
  - **Active Genre Filter**
  - **Last Played Track & Playback Position Timestamp**
  - **Volume & Mute Settings**
  - **Liked Songs / Favorites List**
  - **Shuffle & Repeat States**

### 4. Interactive Live Visualizer & Synced Lyrics
- **Real-Time Canvas Visualizer**: Connected directly to the Web Audio `AnalyserNode` with Equalizer Bars, Glowing Oscilloscope Wave, and Radial Aura modes.
- **Synchronized Lyrics Modal**: Real-time line highlighting in sync with track progress. Click any lyric line to jump playback directly to that timestamp.
- **Queue Manager**: Slide-out drawer displaying current playing track and upcoming queue with one-click play.

---

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start the React development server
npm run dev

# Or build for production
npm run build
```

Then open `http://localhost:3000` in your browser.

---

## 📁 React Project Architecture

```
├── package.json                   # Dependencies and scripts
├── vite.config.js                 # Vite bundler configuration
├── index.html                     # HTML root mounting point
├── src/
│   ├── main.jsx                   # React root entry point with Context Providers
│   ├── App.jsx                    # Core application coordinator & hotkeys
│   ├── index.css                  # Design system & CSS variables for 5 themes
│   ├── context/
│   │   ├── AudioContext.jsx       # Global Web Audio & playback React Context
│   │   └── ThemeContext.jsx       # Theming, preferences & toast notifications Context
│   ├── data/
│   │   └── songsData.js           # Multi-genre catalogue with lyrics & chord progressions
│   └── components/
│       ├── Sidebar.jsx            # Navigation, Curated Playlists & Session status
│       ├── Header.jsx             # Search bar & Theme Switcher dropdown
│       ├── GenreFilter.jsx        # Genre filter pills
│       ├── HeroBanner.jsx         # Dynamic featured hero track banner
│       ├── SongCard.jsx           # Track cards with hover play & like toggle
│       ├── TrackTable.jsx         # Catalogue table with animated equalizer bars
│       ├── PlayerBar.jsx          # Bottom persistent player with scrubber & controls
│       ├── VisualizerOverlay.jsx  # Live 3D audio spectrum canvas visualizer
│       ├── LyricsOverlay.jsx      # Synchronized karaoke lyrics modal
│       ├── QueueDrawer.jsx        # Slide-out queue manager
│       └── Toast.jsx              # Floating notifications manager
└── README.md
```
