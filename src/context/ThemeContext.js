import React, { createContext, useContext, useState, useEffect } from 'react';
import { getFromStorage, saveToStorage } from '../utils/storage';

const ThemeContext = createContext();

export const themes = {
  dark: {
    name: 'dark',
    bg: 'from-purple-900 via-blue-900 to-black',
    sidebar: 'bg-black bg-opacity-40',
    card: 'bg-white bg-opacity-10',
    text: 'text-white',
    textSecondary: 'text-gray-400',
    accent: 'bg-purple-600',
    accentHover: 'hover:bg-purple-700',
  },
  light: {
    name: 'light',
    bg: 'from-purple-100 via-blue-100 to-white',
    sidebar: 'bg-white bg-opacity-80',
    card: 'bg-gray-100',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    accent: 'bg-purple-500',
    accentHover: 'hover:bg-purple-600',
  },
  midnight: {
    name: 'midnight',
    bg: 'from-indigo-950 via-purple-950 to-black',
    sidebar: 'bg-black bg-opacity-60',
    card: 'bg-white bg-opacity-5',
    text: 'text-white',
    textSecondary: 'text-gray-400',
    accent: 'bg-indigo-600',
    accentHover: 'hover:bg-indigo-700',
  },
  sunset: {
    name: 'sunset',
    bg: 'from-orange-900 via-red-900 to-black',
    sidebar: 'bg-black bg-opacity-40',
    card: 'bg-white bg-opacity-10',
    text: 'text-white',
    textSecondary: 'text-gray-400',
    accent: 'bg-orange-600',
    accentHover: 'hover:bg-orange-700',
  }
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('dark');

  useEffect(() => {
    const savedTheme = getFromStorage('theme', 'dark');
    setCurrentTheme(savedTheme);
  }, []);

  const changeTheme = (themeName) => {
    setCurrentTheme(themeName);
    saveToStorage('theme', themeName);
  };

  return (
    <ThemeContext.Provider value={{ theme: themes[currentTheme], currentTheme, changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};