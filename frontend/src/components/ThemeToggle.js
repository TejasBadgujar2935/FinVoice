import React from 'react';
import { useTheme } from '../context/ThemeContext';
import './ThemeToggle.css';

const ThemeToggle = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <div className="theme-toggle-container">
      <button 
        className={`theme-toggle-btn ${isDarkMode ? 'dark' : 'light'}`}
        onClick={toggleTheme}
        aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
      >
        <div className="toggle-track">
          <div className="toggle-thumb">
            {isDarkMode ? (
              <span className="moon-icon">🌙</span>
            ) : (
              <span className="sun-icon">☀️</span>
            )}
          </div>
        </div>
        
        <div className="toggle-labels">
          <span className={`label light ${!isDarkMode ? 'active' : ''}`}>Light</span>
          <span className={`label dark ${isDarkMode ? 'active' : ''}`}>Dark</span>
        </div>
      </button>
      
      <div className="theme-indicator">
        <span className="indicator-icon">
          {isDarkMode ? '🌙' : '☀️'}
        </span>
        <span className="indicator-text">
          {isDarkMode ? 'Dark Mode' : 'Light Mode'}
        </span>
      </div>
    </div>
  );
};

export default ThemeToggle;
