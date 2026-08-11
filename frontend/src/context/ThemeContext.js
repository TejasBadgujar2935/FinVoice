import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check localStorage for saved theme preference
    const savedTheme = localStorage.getItem('finvoice-theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    // Default to light mode
    return false;
  });

  const [theme, setTheme] = useState({
    // Light theme colors
    light: {
      primary: '#667eea',
      secondary: '#764ba2',
      accent: '#f093fb',
      background: '#f8fafc',
      surface: '#ffffff',
      text: '#2c3e50',
      textSecondary: '#7f8c8d',
      border: 'rgba(102, 126, 234, 0.1)',
      shadow: 'rgba(0, 0, 0, 0.1)',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
      info: '#2196F3'
    },
    // Dark theme colors
    dark: {
      primary: '#8b9df9',
      secondary: '#9b6bc7',
      accent: '#f4a6e0',
      background: '#1a1a2e',
      surface: '#16213e',
      text: '#ffffff',
      textSecondary: '#b8c5d6',
      border: 'rgba(139, 157, 249, 0.2)',
      shadow: 'rgba(0, 0, 0, 0.3)',
      success: '#66bb6a',
      warning: '#ffb74d',
      error: '#ef5350',
      info: '#64b5f6'
    }
  });

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const getCurrentTheme = () => {
    return isDarkMode ? theme.dark : theme.light;
  };

  // Apply theme to CSS variables
  useEffect(() => {
    const currentTheme = getCurrentTheme();
    const root = document.documentElement;
    
    Object.entries(currentTheme).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });

    // Add/remove dark class for global styling
    if (isDarkMode) {
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
    }

    // Save theme preference to localStorage
    localStorage.setItem('finvoice-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode, theme]);

  const value = {
    isDarkMode,
    toggleTheme,
    getCurrentTheme,
    theme: getCurrentTheme()
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
