import React from 'react';
import { GENRES } from '../data/songsData';
import { useTheme } from '../context/ThemeContext';

export const GenreFilter = () => {
  const { activeGenre, setActiveGenre } = useTheme();

  return (
    <div className="genre-filter-bar">
      {GENRES.map(g => (
        <button
          key={g.id}
          className={`genre-pill ${activeGenre === g.id ? 'active' : ''}`}
          onClick={() => setActiveGenre(g.id)}
        >
          {g.name}
        </button>
      ))}
    </div>
  );
};
