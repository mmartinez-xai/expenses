'use client';

import { useState, useEffect } from 'react';

export function useTheme() {
  const [isDark, setIsDark] = useState(true); // Default to dark mode
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load theme preference from localStorage
    const stored = localStorage.getItem('theme');
    const prefersDark = stored ? stored === 'dark' : true; // Default to dark
    
    setIsDark(prefersDark);
    
    // Apply immediately to prevent flash
    if (prefersDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      // Update the DOM
      if (isDark) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
    }
  }, [isDark, isLoaded]);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  return { isDark, toggleTheme, isLoaded };
}

