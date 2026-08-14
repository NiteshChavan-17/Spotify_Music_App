import React, { useState, useRef, useEffect } from 'react';
import { THEMES } from '../data/songsData';
import { useTheme } from '../context/ThemeContext';

export const Header = () => {
  const { theme, setTheme, searchQuery, setSearchQuery } = useTheme();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentThemeObj = THEMES.find(t => t.id === theme) || THEMES[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <header className="top-header">
      <div className="header-left">
        <div className="nav-history-btns">
          <button className="history-btn" aria-label="Back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button className="history-btn" aria-label="Forward">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>

        <div className="search-container">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="What do you want to listen to?"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="header-right" ref={dropdownRef}>
        <div className="theme-selector-wrapper">
          <button
            className="theme-btn"
            onClick={(e) => {
              e.stopPropagation();
              setIsDropdownOpen(prev => !prev);
            }}
          >
            <span className="theme-color-dot" style={{ backgroundColor: currentThemeObj.previewColor }}></span>
            <span>{currentThemeObj.name}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>

          {isDropdownOpen && (
            <div className="theme-dropdown">
              {THEMES.map(t => (
                <div
                  key={t.id}
                  className={`theme-option ${t.id === theme ? 'active' : ''}`}
                  onClick={() => {
                    setTheme(t.id);
                    setIsDropdownOpen(false);
                  }}
                >
                  <div className="theme-option-left">
                    <span className="theme-color-dot" style={{ backgroundColor: t.previewColor }}></span>
                    <span>{t.name}</span>
                  </div>
                  <span className="theme-badge">{t.badge}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
