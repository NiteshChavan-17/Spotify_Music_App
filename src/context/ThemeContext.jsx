import React, { createContext, useContext, useState, useEffect } from 'react';
import { THEMES } from '../data/songsData';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    try {
      return localStorage.getItem('spotify_theme') || 'spotify-dark';
    } catch {
      return 'spotify-dark';
    }
  });

  const [activeGenre, setActiveGenreState] = useState(() => {
    try {
      return localStorage.getItem('spotify_genre') || 'all';
    } catch {
      return 'all';
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activePlaylistId, setActivePlaylistId] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('spotify_theme', theme);
    } catch (e) {
      console.warn('Could not save theme to localStorage:', e);
    }
  }, [theme]);

  const setTheme = (newTheme) => {
    setThemeState(newTheme);
    const tObj = THEMES.find(t => t.id === newTheme);
    showToast(`Theme switched to ${tObj ? tObj.name : newTheme}`);
  };

  const setActiveGenre = (genre) => {
    setActiveGenreState(genre);
    try {
      localStorage.setItem('spotify_genre', genre);
    } catch (e) {
      console.warn(e);
    }
    showToast(`Filtered by ${genre === 'all' ? 'All Tracks' : genre}`);
  };

  const showToast = (message) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  return (
    <ThemeContext.Provider value={{
      theme,
      setTheme,
      activeGenre,
      setActiveGenre,
      searchQuery,
      setSearchQuery,
      activePlaylistId,
      setActivePlaylistId,
      toasts,
      showToast
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
