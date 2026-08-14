import React from 'react';
import { useTheme } from '../context/ThemeContext';

export const Toast = () => {
  const { toasts } = useTheme();

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className="toast-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
};
