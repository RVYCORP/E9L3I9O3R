
// contexts/ThemeContext.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { themes, applyThemeToDocument, DEFAULT_THEME_ID } from '../themes';
import { ThemeContext } from './ThemeContextCore';
export { ThemeContext };

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentThemeId, setCurrentThemeId] = useState<string>(() => {
    // Total Purge of Legacy States
    const legacyKeys = ['elior-theme-id', 'lark-theme', 'celestial-fire-theme', 'elior-v11-theme'];
    const legacyIds = ['celestial_fire', 'lark-theme', 'celestial-fire-theme', 'heavenly_vine', 'v11_dawn'];
    
    let savedId: string | null = null;
    
    // Check and purge legacy keys
    legacyKeys.forEach(key => {
        const val = localStorage.getItem(key);
        if (val) {
            if (legacyIds.includes(val)) {
                console.log(`[FIREWALL] Purging legacy theme state: ${val}`);
                localStorage.removeItem(key);
            } else if (key === 'elior-theme-id') {
                savedId = val;
            }
        }
    });

    if (!savedId || legacyIds.includes(savedId)) {
        return DEFAULT_THEME_ID;
    }
    return savedId;
  });
  
  const [themeUpdateCounter, setThemeUpdateCounter] = useState(0);

  useEffect(() => {
    const selectedTheme = themes.find(t => t.id === currentThemeId) || themes.find(t => t.id === DEFAULT_THEME_ID) || themes[0];
    applyThemeToDocument(selectedTheme);
    localStorage.setItem('elior-theme-id', currentThemeId);
    setThemeUpdateCounter(prev => prev + 1); 
  }, [currentThemeId]);

  const setThemeById = useCallback((themeId: string) => {
    const themeExists = themes.some(t => t.id === themeId);
    if (themeExists) {
      setCurrentThemeId(themeId);
    } else {
      console.warn(`Theme with id "${themeId}" not found. Reverting to Emerald Protocol.`);
      setCurrentThemeId(DEFAULT_THEME_ID);
    }
  }, []);

  const currentTheme = useMemo(() => {
    return themes.find(t => t.id === currentThemeId) || themes.find(t => t.id === DEFAULT_THEME_ID) || themes[0];
  }, [currentThemeId]);
  

  const value = useMemo(() => ({ 
    theme: currentTheme, 
    setThemeById, 
    availableThemes: themes, 
    themeWillUpdateBodyStyle: themeUpdateCounter 
  }), [currentTheme, setThemeById, themeUpdateCounter]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
