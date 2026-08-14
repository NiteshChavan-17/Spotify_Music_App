/**
 * Spotify App - Main Application Coordinator
 * Handles UI interactions, rendering, visualizer animation, events, and persistent state sync.
 */

class SpotifyProApp {
  constructor() {
    this.dom = {};
    this.visAnimationId = null;
  }

  init() {
    this.cacheDomElements();
    this.applyTheme(state.get('theme'));
    this.setupEventListeners();
    this.subscribeToState();

    // Initial Render
    this.renderGenrePills();
    this.renderThemesDropdown();
    this.renderPlaylistsSidebar();
    this.renderMainContent();
    this.restorePlaybackSession();

    this.showToast(`Welcome back! Resumed your music preferences.`);
  }

  cacheDomElements() {
    this.dom = {
      appRoot: document.getElementById('app-root'),
      ambientGlow: document.getElementById('ambient-glow'),
      genreFilterBar: document.getElementById('genre-filter-bar'),
      themeBtn: document.getElementById('theme-toggle-btn'),
      themeDropdown: document.getElementById('theme-dropdown'),
      themeSelectedName: document.getElementById('theme-selected-name'),
      themeDot: document.getElementById('theme-dot'),
      searchInput: document.getElementById('search-input'),
      playlistsSidebar: document.getElementById('playlists-sidebar'),
      mainViewContainer: document.getElementById('main-view-container'),
      
      // Bottom Player
      playerThumb: document.getElementById('player-thumb'),
      playerTitle: document.getElementById('player-title'),
      playerArtist: document.getElementById('player-artist'),
      playerLikeBtn: document.getElementById('player-like-btn'),
      playPauseMainBtn: document.getElementById('btn-play-pause-main'),
      playPauseMainIcon: document.getElementById('icon-play-pause-main'),
      prevBtn: document.getElementById('btn-prev'),
      nextBtn: document.getElementById('btn-next'),
      shuffleBtn: document.getElementById('btn-shuffle'),
      repeatBtn: document.getElementById('btn-repeat'),
      currentTimeLabel: document.getElementById('time-current'),
      durationLabel: document.getElementById('time-duration'),
      scrubberTrack: document.getElementById('scrubber-track'),
      scrubberFill: document.getElementById('scrubber-fill'),
      scrubberThumb: document.getElementById('scrubber-thumb'),
      volumeTrack: document.getElementById('volume-track'),
      volumeFill: document.getElementById('volume-fill'),
      volumeThumb: document.getElementById('volume-thumb'),
      muteBtn: document.getElementById('btn-mute'),
      muteIcon: document.getElementById('icon-mute'),
      
      // Feature Toggles
      btnVisualizer: document.getElementById('btn-toggle-visualizer'),
      btnLyrics: document.getElementById('btn-toggle-lyrics'),
      btnQueue: document.getElementById('btn-toggle-queue'),
      
      // Overlays
      visualizerOverlay: document.getElementById('visualizer-overlay'),
      visCanvas: document.getElementById('visualizer-canvas'),
      visCloseBtn: document.getElementById('btn-close-visualizer'),
      visModeBtns: document.querySelectorAll('.vis-mode-btn'),
      
      lyricsOverlay: document.getElementById('lyrics-overlay'),
      lyricsCloseBtn: document.getElementById('btn-close-lyrics'),
      lyricsAlbumArt: document.getElementById('lyrics-album-art'),
      lyricsSongTitle: document.getElementById('lyrics-song-title'),
      lyricsSongArtist: document.getElementById('lyrics-song-artist'),
      lyricsStream: document.getElementById('lyrics-stream'),
      
      queueDrawer: document.getElementById('queue-drawer'),
      queueCloseBtn: document.getElementById('btn-close-queue'),
      queueList: document.getElementById('queue-list'),

      toastContainer: document.getElementById('toast-container'),
      userLastPlayedNote: document.getElementById('user-last-played-note')
    };
  }

  // --- Theme Management ---
  applyTheme(themeId) {
    document.documentElement.setAttribute('data-theme', themeId);
    state.set('theme', themeId);

    const themeObj = THEMES.find(t => t.id === themeId) || THEMES[0];
    if (this.dom.themeSelectedName) {
      this.dom.themeSelectedName.textContent = themeObj.name;
    }
    if (this.dom.themeDot) {
      this.dom.themeDot.style.backgroundColor = themeObj.previewColor;
    }
    this.renderThemesDropdown();
  }

  renderThemesDropdown() {
    if (!this.dom.themeDropdown) return;
    const current = state.get('theme');
    this.dom.themeDropdown.innerHTML = THEMES.map(t => `
      <div class="theme-option ${t.id === current ? 'active' : ''}" data-theme-id="${t.id}">
        <div class="theme-option-left">
          <span class="theme-color-dot" style="background-color: ${t.previewColor};"></span>
          <span>${t.name}</span>
        </div>
        <span class="theme-badge">${t.badge}</span>
      </div>
    `).join('');

    this.dom.themeDropdown.querySelectorAll('.theme-option').forEach(el => {
      el.addEventListener('click', (e) => {
        const themeId = el.getAttribute('data-theme-id');
        this.applyTheme(themeId);
        this.dom.themeDropdown.classList.remove('open');
        this.showToast(`Theme switched to ${el.querySelector('.theme-option-left span:last-child').textContent}`);
      });
    });
  }

  // --- Genre Filtering & Pills ---
  renderGenrePills() {
    if (!this.dom.genreFilterBar) return;
    const activeGenre = state.get('activeGenre');
    this.dom.genreFilterBar.innerHTML = GENRES.map(g => `
      <button class="genre-pill ${g.id === activeGenre ? 'active' : ''}" data-genre="${g.id}">
        ${g.name}
      </button>
    `).join('');

    this.dom.genreFilterBar.querySelectorAll('.genre-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const genreId = btn.getAttribute('data-genre');
        state.set('activeGenre', genreId);
        this.renderGenrePills();
        this.renderMainContent();
        this.showToast(`Filtered by ${genreId === 'all' ? 'All Genres' : genreId}`);
      });
    });
  }

  // --- Sidebar Playlists ---
  renderPlaylistsSidebar() {
    if (!this.dom.playlistsSidebar) return;
    const activePlaylistId = state.get('activePlaylistId');
    this.dom.playlistsSidebar.innerHTML = PLAYLISTS.map(p => `
      <div class="playlist-item ${p.id === activePlaylistId ? 'active' : ''}" data-playlist-id="${p.id}">
        <img src="${p.cover}" alt="${p.name}" loading="lazy" />
        <div class="playlist-info">
          <span class="playlist-name">${p.name}</span>
          <span class="playlist-meta">${p.trackIds.length} songs • Curated</span>
        </div>
      </div>
    `).join('');

    this.dom.playlistsSidebar.querySelectorAll('.playlist-item').forEach(item => {
      item.addEventListener('click', () => {
        const playlistId = item.getAttribute('data-playlist-id');
        state.update({
          activePlaylistId: playlistId,
          activeView: `playlist-${playlistId}`
        });
        this.renderPlaylistsSidebar();
        this.renderMainContent();
      });
    });
  }

  // --- Main Content Views ---
  renderMainContent() {
    if (!this.dom.mainViewContainer) return;

    const activeGenre = state.get('activeGenre');
    const query = state.get('searchQuery').toLowerCase().trim();
    const currentTrackId = state.get('currentTrackId');
    const isPlaying = audioPlayer.isPlaying;

    let filteredTracks = SONGS_DATA;
    if (activeGenre && activeGenre !== 'all') {
      filteredTracks = filteredTracks.filter(t => t.genre.toLowerCase() === activeGenre.toLowerCase());
    }
    if (query) {
      filteredTracks = filteredTracks.filter(t => 
        t.title.toLowerCase().includes(query) ||
        t.artist.toLowerCase().includes(query) ||
        t.album.toLowerCase().includes(query) ||
        t.genre.toLowerCase().includes(query)
      );
    }

    const featuredTrack = filteredTracks[0] || SONGS_DATA[0];

    // Dynamic accent glow
    if (this.dom.ambientGlow && featuredTrack) {
      this.dom.ambientGlow.style.background = `radial-gradient(circle at 50% -20%, ${featuredTrack.accentColor} 0%, transparent 75%)`;
    }

    this.dom.mainViewContainer.innerHTML = `
      <!-- Hero Feature Banner -->
      <section class="hero-banner" style="border-left: 4px solid ${featuredTrack.accentColor};">
        <div class="hero-info">
          <span class="hero-tag">Featured in ${activeGenre === 'all' ? 'Global Top 50' : activeGenre}</span>
          <h1 class="hero-title">${featuredTrack.title}</h1>
          <p class="hero-desc">Experience the ultimate sonic journey by ${featuredTrack.artist} from the album "${featuredTrack.album}". Mastered in 3D binaural audio.</p>
          <div class="hero-actions">
            <button class="btn-primary-play" id="btn-hero-play" data-track-id="${featuredTrack.id}">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <span>${currentTrackId === featuredTrack.id && isPlaying ? 'Pause Track' : 'Play Now'}</span>
            </button>
            <button class="btn-secondary-action btn-hero-like" data-track-id="${featuredTrack.id}">
              ${state.isLiked(featuredTrack.id) ? '♥ In Your Favorites' : '♡ Add to Favorites'}
            </button>
          </div>
        </div>
        <div class="hero-cover-wrap">
          <img src="${featuredTrack.cover}" alt="${featuredTrack.title}" />
        </div>
      </section>

      <!-- Section: Recently Played & Popular -->
      <section>
        <div class="section-header">
          <div>
            <h2 class="section-title">${query ? `Search results for "${query}"` : (activeGenre === 'all' ? 'Popular & Trending' : `${activeGenre} Spotlight`)}</h2>
            <span class="section-subtitle">${filteredTracks.length} tracks available in high-fidelity audio</span>
          </div>
        </div>

        <div class="songs-grid">
          ${filteredTracks.map(track => this.renderSongCard(track, currentTrackId, isPlaying)).join('')}
        </div>
      </section>

      <!-- Section: Complete Track List Table -->
      <section>
        <div class="section-header">
          <h2 class="section-title">Track Catalogue</h2>
        </div>

        <table class="track-table">
          <thead>
            <tr>
              <th style="width: 40px;">#</th>
              <th>Title</th>
              <th>Album</th>
              <th>Genre</th>
              <th style="text-align: right;">Plays</th>
              <th style="text-align: right;">Time</th>
              <th style="text-align: right;"></th>
            </tr>
          </thead>
          <tbody>
            ${filteredTracks.map((track, idx) => this.renderTrackTableRow(track, idx + 1, currentTrackId, isPlaying)).join('')}
          </tbody>
        </table>
      </section>
    `;

    this.attachMainViewListeners();
  }

  renderSongCard(track, currentTrackId, isPlaying) {
    const isCurrent = track.id === currentTrackId;
    const isThisPlaying = isCurrent && isPlaying;
    const isLiked = state.isLiked(track.id);

    return `
      <div class="song-card ${isThisPlaying ? 'playing' : ''}" data-track-id="${track.id}">
        <div class="song-cover-box">
          <img src="${track.cover}" alt="${track.title}" loading="lazy" />
          <button class="card-play-btn" data-action="play-card" data-track-id="${track.id}" aria-label="Play ${track.title}">
            ${isThisPlaying ? `
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            ` : `
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            `}
          </button>
        </div>
        <div class="song-card-info">
          <span class="song-card-title">${track.title}</span>
          <span class="song-card-artist">${track.artist}</span>
          <div class="song-card-footer">
            <span class="genre-tag-sm">${track.genre}</span>
            <button class="btn-like ${isLiked ? 'liked' : ''}" data-action="like-btn" data-track-id="${track.id}">
              ${isLiked ? '♥' : '♡'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  renderTrackTableRow(track, index, currentTrackId, isPlaying) {
    const isCurrent = track.id === currentTrackId;
    const isThisPlaying = isCurrent && isPlaying;
    const isLiked = state.isLiked(track.id);
    const durationFormatted = this.formatTime(track.duration);

    return `
      <tr class="track-row ${isThisPlaying ? 'playing' : ''}" data-track-id="${track.id}">
        <td class="track-index-col">
          ${isThisPlaying ? `
            <div class="eq-bars">
              <div class="eq-bar"></div>
              <div class="eq-bar"></div>
              <div class="eq-bar"></div>
            </div>
          ` : index}
        </td>
        <td class="track-title-col">
          <img class="track-thumb" src="${track.cover}" alt="${track.title}" loading="lazy" />
          <div class="track-title-block">
            <span class="track-title-text">${track.title}</span>
            <span class="track-artist-text">${track.artist}</span>
          </div>
        </td>
        <td class="track-album-col">${track.album}</td>
        <td><span class="genre-tag-sm">${track.genre}</span></td>
        <td style="text-align: right; color: var(--text-muted); font-size: 12px;">${track.plays}</td>
        <td class="track-time-col">${durationFormatted}</td>
        <td class="track-actions-col">
          <button class="btn-like ${isLiked ? 'liked' : ''}" data-action="like-btn" data-track-id="${track.id}">
            ${isLiked ? '♥' : '♡'}
          </button>
        </td>
      </tr>
    `;
  }

  attachMainViewListeners() {
    // Hero Play button
    const heroPlay = document.getElementById('btn-hero-play');
    if (heroPlay) {
      heroPlay.addEventListener('click', () => {
        const trackId = heroPlay.getAttribute('data-track-id');
        if (state.get('currentTrackId') === trackId && audioPlayer.isPlaying) {
          audioPlayer.pause();
        } else {
          audioPlayer.play(trackId);
        }
      });
    }

    const heroLike = document.querySelector('.btn-hero-like');
    if (heroLike) {
      heroLike.addEventListener('click', () => {
        const trackId = heroLike.getAttribute('data-track-id');
        const isNowLiked = state.toggleLike(trackId);
        this.renderMainContent();
        this.updatePlayerUI();
        this.showToast(isNowLiked ? 'Added to Liked Songs' : 'Removed from Liked Songs');
      });
    }

    // Card & Table Row Play & Like actions
    document.querySelectorAll('[data-track-id]').forEach(el => {
      el.addEventListener('click', (e) => {
        const trackId = el.getAttribute('data-track-id');
        const likeBtn = e.target.closest('[data-action="like-btn"]');
        if (likeBtn) {
          e.stopPropagation();
          const isNowLiked = state.toggleLike(trackId);
          this.renderMainContent();
          this.updatePlayerUI();
          this.showToast(isNowLiked ? 'Added to Liked Songs' : 'Removed from Liked Songs');
          return;
        }

        const cardPlayBtn = e.target.closest('[data-action="play-card"]');
        if (cardPlayBtn || el.classList.contains('track-row') || el.classList.contains('song-card')) {
          if (state.get('currentTrackId') === trackId && audioPlayer.isPlaying) {
            audioPlayer.pause();
          } else {
            audioPlayer.play(trackId);
          }
        }
      });
    });
  }

  // --- Session & Playback Restoration ---
  restorePlaybackSession() {
    const savedTrackId = state.get('currentTrackId') || SONGS_DATA[0].id;
    const savedTime = state.get('lastPlayedTime') || 0;
    const savedVol = state.get('volume') !== undefined ? state.get('volume') : 0.8;
    const isMuted = !!state.get('isMuted');

    audioPlayer.loadTrack(savedTrackId, savedTime);
    audioPlayer.setVolume(savedVol);
    if (isMuted) audioPlayer.toggleMute();

    this.updatePlayerUI();
    this.updateScrubber(savedTime, audioPlayer.duration);
    this.updateVolumeUI(savedVol, isMuted);
    this.updateShuffleRepeatUI();
    this.updateUserStatusCard();
  }

  updatePlayerUI() {
    const track = audioPlayer.currentTrack || SONGS_DATA[0];
    const isPlaying = audioPlayer.isPlaying;
    const isLiked = state.isLiked(track.id);

    if (this.dom.playerThumb) this.dom.playerThumb.src = track.cover;
    if (this.dom.playerTitle) this.dom.playerTitle.textContent = track.title;
    if (this.dom.playerArtist) this.dom.playerArtist.textContent = track.artist;
    if (this.dom.durationLabel) this.dom.durationLabel.textContent = this.formatTime(track.duration);

    if (this.dom.playerLikeBtn) {
      this.dom.playerLikeBtn.innerHTML = isLiked ? '♥' : '♡';
      this.dom.playerLikeBtn.classList.toggle('liked', isLiked);
    }

    if (this.dom.playPauseMainIcon) {
      if (isPlaying) {
        this.dom.playPauseMainIcon.innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
      } else {
        this.dom.playPauseMainIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
      }
    }

    // Dynamic accent glow in app
    if (this.dom.ambientGlow && track.accentColor) {
      this.dom.ambientGlow.style.background = `radial-gradient(circle at 50% -20%, ${track.accentColor} 0%, transparent 75%)`;
    }

    this.updateLyricsModal();
    this.renderQueue();
    this.updateUserStatusCard();
  }

  updateScrubber(currentTime, duration) {
    if (!duration) return;
    const pct = Math.min(100, Math.max(0, (currentTime / duration) * 100));
    if (this.dom.scrubberFill) this.dom.scrubberFill.style.width = `${pct}%`;
    if (this.dom.scrubberThumb) this.dom.scrubberThumb.style.left = `${pct}%`;
    if (this.dom.currentTimeLabel) this.dom.currentTimeLabel.textContent = this.formatTime(currentTime);

    // Sync lyrics line
    this.syncLyricsTime(currentTime);
  }

  updateVolumeUI(vol, isMuted) {
    const pct = isMuted ? 0 : vol * 100;
    if (this.dom.volumeFill) this.dom.volumeFill.style.width = `${pct}%`;
    if (this.dom.volumeThumb) this.dom.volumeThumb.style.left = `${pct}%`;

    if (this.dom.muteIcon) {
      if (isMuted || vol === 0) {
        this.dom.muteIcon.innerHTML = `<path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`;
      } else if (vol < 0.5) {
        this.dom.muteIcon.innerHTML = `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>`;
      } else {
        this.dom.muteIcon.innerHTML = `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>`;
      }
    }
  }

  updateShuffleRepeatUI() {
    const isShuffle = state.get('isShuffle');
    const repeatMode = state.get('repeatMode');

    if (this.dom.shuffleBtn) {
      this.dom.shuffleBtn.classList.toggle('active', isShuffle);
    }
    if (this.dom.repeatBtn) {
      this.dom.repeatBtn.classList.toggle('active', repeatMode !== 'off');
      this.dom.repeatBtn.setAttribute('title', `Repeat: ${repeatMode.toUpperCase()}`);
    }
  }

  updateUserStatusCard() {
    if (!this.dom.userLastPlayedNote) return;
    const track = audioPlayer.currentTrack;
    const theme = state.get('theme');
    const genre = state.get('activeGenre');
    if (track) {
      this.dom.userLastPlayedNote.innerHTML = `Last track: <strong>${track.title}</strong><br>Genre: <strong>${genre}</strong> • Theme: <strong>${theme}</strong>`;
    }
  }

  // --- Overlays (Visualizer, Lyrics, Queue) ---
  toggleVisualizer(open = null) {
    const isOpen = open !== null ? open : !state.get('isVisualizerOpen');
    state.set('isVisualizerOpen', isOpen, false);
    this.dom.visualizerOverlay.classList.toggle('open', isOpen);
    this.dom.btnVisualizer.classList.toggle('active', isOpen);

    if (isOpen) {
      this.startVisualizerAnimation();
    } else {
      this.stopVisualizerAnimation();
    }
  }

  startVisualizerAnimation() {
    const canvas = this.dom.visCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth * window.devicePixelRatio;
      canvas.height = canvas.parentElement.clientHeight * window.devicePixelRatio;
    };
    resize();
    window.addEventListener('resize', resize, { once: true });

    const render = () => {
      this.visAnimationId = requestAnimationFrame(render);
      const freqData = audioPlayer.getFrequencyData();
      const style = state.get('visualizerStyle') || 'bars';
      const width = canvas.width;
      const height = canvas.height;
      const activeColor = audioPlayer.currentTrack?.accentColor || '#1ed760';

      ctx.clearRect(0, 0, width, height);

      if (style === 'bars') {
        const barCount = 48;
        const barWidth = width / barCount;
        for (let i = 0; i < barCount; i++) {
          const val = freqData[i % freqData.length] / 255;
          const barHeight = Math.max(8, val * height * 0.85);

          const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
          gradient.addColorStop(0, activeColor);
          gradient.addColorStop(1, '#ffffff');

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.roundRect(i * barWidth + 4, height - barHeight, barWidth - 8, barHeight, [4, 4, 0, 0]);
          ctx.fill();
        }
      } else if (style === 'wave') {
        ctx.beginPath();
        ctx.lineWidth = 4 * window.devicePixelRatio;
        ctx.strokeStyle = activeColor;
        ctx.shadowBlur = 16;
        ctx.shadowColor = activeColor;

        const sliceWidth = width / freqData.length;
        let x = 0;
        for (let i = 0; i < freqData.length; i++) {
          const v = freqData[i] / 128.0;
          const y = (v * height) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (style === 'radial') {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.25;
        const numPoints = 64;

        ctx.beginPath();
        for (let i = 0; i < numPoints; i++) {
          const angle = (i / numPoints) * Math.PI * 2;
          const val = freqData[i % freqData.length] / 255;
          const r = radius + val * 70 * window.devicePixelRatio;
          const x = centerX + Math.cos(angle) * r;
          const y = centerY + Math.sin(angle) * r;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = 3 * window.devicePixelRatio;
        ctx.shadowBlur = 20;
        ctx.shadowColor = activeColor;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    };
    render();
  }

  stopVisualizerAnimation() {
    if (this.visAnimationId) {
      cancelAnimationFrame(this.visAnimationId);
      this.visAnimationId = null;
    }
  }

  toggleLyrics(open = null) {
    const isOpen = open !== null ? open : !state.get('isLyricsOpen');
    state.set('isLyricsOpen', isOpen, false);
    this.dom.lyricsOverlay.classList.toggle('open', isOpen);
    this.dom.btnLyrics.classList.toggle('active', isOpen);
    if (isOpen) {
      this.updateLyricsModal();
    }
  }

  updateLyricsModal() {
    const track = audioPlayer.currentTrack;
    if (!track || !this.dom.lyricsStream) return;

    if (this.dom.lyricsAlbumArt) this.dom.lyricsAlbumArt.src = track.cover;
    if (this.dom.lyricsSongTitle) this.dom.lyricsSongTitle.textContent = track.title;
    if (this.dom.lyricsSongArtist) this.dom.lyricsSongArtist.textContent = track.artist;

    const lyrics = track.lyrics || [{ time: 0, text: "Lyrics unavailable for this track." }];
    this.dom.lyricsStream.innerHTML = lyrics.map((line, idx) => `
      <div class="lyric-line" data-time="${line.time}" data-index="${idx}">
        ${line.text}
      </div>
    `).join('');

    this.dom.lyricsStream.querySelectorAll('.lyric-line').forEach(el => {
      el.addEventListener('click', () => {
        const t = parseFloat(el.getAttribute('data-time'));
        audioPlayer.seek(t);
        if (!audioPlayer.isPlaying) audioPlayer.play();
      });
    });

    this.syncLyricsTime(audioPlayer.currentTime);
  }

  syncLyricsTime(currentTime) {
    if (!this.dom.lyricsStream) return;
    const lines = this.dom.lyricsStream.querySelectorAll('.lyric-line');
    if (!lines.length) return;

    let activeLine = null;
    lines.forEach(line => {
      const time = parseFloat(line.getAttribute('data-time'));
      if (currentTime >= time) {
        activeLine = line;
      }
    });

    lines.forEach(l => l.classList.remove('active'));
    if (activeLine) {
      activeLine.classList.add('active');
      activeLine.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  toggleQueue(open = null) {
    const isOpen = open !== null ? open : !state.get('isQueueOpen');
    state.set('isQueueOpen', isOpen, false);
    this.dom.queueDrawer.classList.toggle('open', isOpen);
    this.dom.btnQueue.classList.toggle('active', isOpen);
    if (isOpen) {
      this.renderQueue();
    }
  }

  renderQueue() {
    if (!this.dom.queueList) return;
    const queue = state.get('queue') || SONGS_DATA.map(t => t.id);
    const currentId = audioPlayer.currentTrack?.id;

    this.dom.queueList.innerHTML = queue.map((id, index) => {
      const track = SONGS_DATA.find(t => t.id === id);
      if (!track) return '';
      const isCurrent = track.id === currentId;

      return `
        <div class="playlist-item ${isCurrent ? 'active' : ''}" data-queue-track-id="${track.id}">
          <img src="${track.cover}" alt="${track.title}" />
          <div class="playlist-info">
            <span class="playlist-name">${track.title}</span>
            <span class="playlist-meta">${track.artist}</span>
          </div>
          ${isCurrent ? `
            <div class="eq-bars" style="margin-left: auto;">
              <div class="eq-bar"></div><div class="eq-bar"></div><div class="eq-bar"></div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    this.dom.queueList.querySelectorAll('[data-queue-track-id]').forEach(el => {
      el.addEventListener('click', () => {
        const tid = el.getAttribute('data-queue-track-id');
        audioPlayer.play(tid);
      });
    });
  }

  // --- Event Listeners & State Subscriptions ---
  setupEventListeners() {
    // Theme Dropdown Toggle
    if (this.dom.themeBtn) {
      this.dom.themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.dom.themeDropdown.classList.toggle('open');
      });
    }

    document.addEventListener('click', (e) => {
      if (this.dom.themeDropdown && !this.dom.themeDropdown.contains(e.target) && e.target !== this.dom.themeBtn) {
        this.dom.themeDropdown.classList.remove('open');
      }
    });

    // Search Input Debounce
    if (this.dom.searchInput) {
      this.dom.searchInput.addEventListener('input', (e) => {
        state.set('searchQuery', e.target.value, false);
        this.renderMainContent();
      });
    }

    // Play/Pause Main Transport
    if (this.dom.playPauseMainBtn) {
      this.dom.playPauseMainBtn.addEventListener('click', () => {
        audioPlayer.togglePlay();
      });
    }

    // Prev / Next Transport
    if (this.dom.prevBtn) {
      this.dom.prevBtn.addEventListener('click', () => audioPlayer.prevTrack());
    }
    if (this.dom.nextBtn) {
      this.dom.nextBtn.addEventListener('click', () => audioPlayer.nextTrack());
    }

    // Shuffle & Repeat Toggles
    if (this.dom.shuffleBtn) {
      this.dom.shuffleBtn.addEventListener('click', () => {
        const next = !state.get('isShuffle');
        state.set('isShuffle', next);
        this.updateShuffleRepeatUI();
        this.showToast(next ? 'Shuffle: ON' : 'Shuffle: OFF');
      });
    }

    if (this.dom.repeatBtn) {
      this.dom.repeatBtn.addEventListener('click', () => {
        const current = state.get('repeatMode');
        const next = current === 'off' ? 'all' : (current === 'all' ? 'one' : 'off');
        state.set('repeatMode', next);
        this.updateShuffleRepeatUI();
        this.showToast(`Repeat mode: ${next.toUpperCase()}`);
      });
    }

    // Scrubber Drag & Click
    this.setupScrubberEvents();

    // Volume Drag & Mute
    this.setupVolumeEvents();

    // Bottom Player Like
    if (this.dom.playerLikeBtn) {
      this.dom.playerLikeBtn.addEventListener('click', () => {
        const track = audioPlayer.currentTrack;
        if (!track) return;
        const isNowLiked = state.toggleLike(track.id);
        this.updatePlayerUI();
        this.renderMainContent();
        this.showToast(isNowLiked ? 'Added to Liked Songs' : 'Removed from Liked Songs');
      });
    }

    // Feature Modals
    if (this.dom.btnVisualizer) this.dom.btnVisualizer.addEventListener('click', () => this.toggleVisualizer());
    if (this.dom.visCloseBtn) this.dom.visCloseBtn.addEventListener('click', () => this.toggleVisualizer(false));

    if (this.dom.btnLyrics) this.dom.btnLyrics.addEventListener('click', () => this.toggleLyrics());
    if (this.dom.lyricsCloseBtn) this.dom.lyricsCloseBtn.addEventListener('click', () => this.toggleLyrics(false));

    if (this.dom.btnQueue) this.dom.btnQueue.addEventListener('click', () => this.toggleQueue());
    if (this.dom.queueCloseBtn) this.dom.queueCloseBtn.addEventListener('click', () => this.toggleQueue(false));

    // Visualizer Mode selector buttons
    if (this.dom.visModeBtns) {
      this.dom.visModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          this.dom.visModeBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          state.set('visualizerStyle', btn.getAttribute('data-mode'));
        });
      });
    }

    // Keyboard Hotkeys
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        audioPlayer.togglePlay();
      } else if (e.code === 'ArrowRight') {
        audioPlayer.seek(audioPlayer.currentTime + 5);
      } else if (e.code === 'ArrowLeft') {
        audioPlayer.seek(audioPlayer.currentTime - 5);
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        audioPlayer.setVolume(state.get('volume') + 0.05);
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        audioPlayer.setVolume(state.get('volume') - 0.05);
      }
    });
  }

  setupScrubberEvents() {
    const track = this.dom.scrubberTrack;
    if (!track) return;

    let isDragging = false;

    const handleSeek = (e) => {
      const rect = track.getBoundingClientRect();
      const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      const percentage = clickX / rect.width;
      const targetTime = percentage * (audioPlayer.duration || 1);
      audioPlayer.seek(targetTime);
      this.updateScrubber(targetTime, audioPlayer.duration);
    };

    track.addEventListener('mousedown', (e) => {
      isDragging = true;
      handleSeek(e);
    });

    window.addEventListener('mousemove', (e) => {
      if (isDragging) handleSeek(e);
    });

    window.addEventListener('mouseup', () => {
      if (isDragging) isDragging = false;
    });
  }

  setupVolumeEvents() {
    const track = this.dom.volumeTrack;
    if (track) {
      let isDragging = false;
      const handleVol = (e) => {
        const rect = track.getBoundingClientRect();
        const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        const vol = clickX / rect.width;
        audioPlayer.setVolume(vol);
      };

      track.addEventListener('mousedown', (e) => {
        isDragging = true;
        handleVol(e);
      });

      window.addEventListener('mousemove', (e) => {
        if (isDragging) handleVol(e);
      });

      window.addEventListener('mouseup', () => {
        if (isDragging) isDragging = false;
      });
    }

    if (this.dom.muteBtn) {
      this.dom.muteBtn.addEventListener('click', () => {
        audioPlayer.toggleMute();
      });
    }
  }

  subscribeToState() {
    state.on('playbackChange', ({ isPlaying, track }) => {
      this.updatePlayerUI();
      this.renderMainContent();
    });

    state.on('trackLoaded', (track) => {
      this.updatePlayerUI();
      this.renderMainContent();
    });

    state.on('timeUpdate', ({ currentTime, duration }) => {
      this.updateScrubber(currentTime, duration);
    });

    state.on('volumeChange', ({ volume, isMuted }) => {
      this.updateVolumeUI(volume, isMuted);
    });
  }

  showToast(message) {
    if (!this.dom.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
      <span>${message}</span>
    `;
    this.dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, 3000);
  }

  formatTime(secs) {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }
}

// Bootstrap on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.spotifyApp = new SpotifyProApp();
  window.spotifyApp.init();
});
