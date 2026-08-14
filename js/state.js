/**
 * Spotify App - State Management with LocalStorage Persistence & Pub/Sub
 */

class AppState {
  constructor() {
    this.STORAGE_KEY = 'spotify_app_state_v2';
    this.listeners = new Map();
    this.state = this.loadInitialState();
  }

  loadInitialState() {
    const defaults = {
      theme: 'spotify-dark',
      activeGenre: 'all',
      currentTrackId: 'track-1',
      lastPlayedTime: 0,
      volume: 0.8,
      isMuted: false,
      isShuffle: false,
      repeatMode: 'all', // 'off' | 'all' | 'one'
      likedSongIds: ['track-1', 'track-4', 'track-7'],
      recentTrackIds: ['track-1', 'track-2', 'track-4'],
      queue: SONGS_DATA.map(t => t.id),
      queueIndex: 0,
      activeView: 'home',
      activePlaylistId: null,
      searchQuery: '',
      isLyricsOpen: false,
      isVisualizerOpen: false,
      isQueueOpen: false,
      visualizerStyle: 'bars' // 'bars' | 'wave' | 'frequency'
    };

    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaults,
          ...parsed,
          // Transient UI flags reset on fresh reload if needed, or keep persistent
          isLyricsOpen: false,
          isVisualizerOpen: false,
          isQueueOpen: false,
          searchQuery: ''
        };
      }
    } catch (e) {
      console.warn('Could not load saved state from localStorage:', e);
    }
    return defaults;
  }

  save() {
    try {
      const toSave = {
        theme: this.state.theme,
        activeGenre: this.state.activeGenre,
        currentTrackId: this.state.currentTrackId,
        lastPlayedTime: this.state.lastPlayedTime,
        volume: this.state.volume,
        isMuted: this.state.isMuted,
        isShuffle: this.state.isShuffle,
        repeatMode: this.state.repeatMode,
        likedSongIds: this.state.likedSongIds,
        recentTrackIds: this.state.recentTrackIds,
        visualizerStyle: this.state.visualizerStyle
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.warn('Could not save state to localStorage:', e);
    }
  }

  get(key) {
    return this.state[key];
  }

  set(key, value, persist = true) {
    const oldValue = this.state[key];
    if (oldValue === value) return;

    this.state[key] = value;
    if (persist) {
      this.save();
    }
    this.emit(key, value, oldValue);
    this.emit('*', this.state);
  }

  update(patch, persist = true) {
    let changed = false;
    for (const [key, value] of Object.entries(patch)) {
      if (this.state[key] !== value) {
        const oldValue = this.state[key];
        this.state[key] = value;
        this.emit(key, value, oldValue);
        changed = true;
      }
    }
    if (changed) {
      if (persist) this.save();
      this.emit('*', this.state);
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    return () => this.listeners.get(event).delete(callback);
  }

  emit(event, ...args) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(cb => {
        try {
          cb(...args);
        } catch (e) {
          console.error(`Error in listener for event "${event}":`, e);
        }
      });
    }
  }

  // Helper actions
  toggleLike(trackId) {
    const liked = new Set(this.state.likedSongIds);
    if (liked.has(trackId)) {
      liked.delete(trackId);
    } else {
      liked.add(trackId);
    }
    const newLiked = Array.from(liked);
    this.set('likedSongIds', newLiked);
    return newLiked.includes(trackId);
  }

  isLiked(trackId) {
    return this.state.likedSongIds.includes(trackId);
  }

  addRecent(trackId) {
    const recents = this.state.recentTrackIds.filter(id => id !== trackId);
    recents.unshift(trackId);
    if (recents.length > 8) recents.pop();
    this.set('recentTrackIds', recents);
  }
}

const state = new AppState();
