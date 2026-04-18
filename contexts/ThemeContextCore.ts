
import { createContext } from 'react';
import { Theme } from '../themes';

export interface ThemeContextType {
  theme: Theme;
  setThemeById: (themeId: string) => void;
  availableThemes: Theme[];
  themeWillUpdateBodyStyle: number; 
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
