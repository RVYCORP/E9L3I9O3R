import React, { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';
import { CHECK_ICON_SVG } from '../constants';

interface ThemeSwitcherProps {
  isRackingMode: boolean;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ isRackingMode }) => {
  const themeContext = useContext(ThemeContext);

  if (!themeContext) {
    return <div>Loading themes...</div>;
  }

  const { theme, setThemeById, availableThemes } = themeContext;

  const visibleThemes = availableThemes.filter(t => !t.hidden || isRackingMode);

  return (
    <div>
      <h3 className="text-lg font-bold text-[var(--theme-accent)] mb-4">Appearance</h3>
      <div className="grid grid-cols-1 gap-4">
        {visibleThemes.map((t) => (
          <button
            key={t.id}
            onClick={() => setThemeById(t.id)}
            className={`w-full p-2 rounded-xl border-2 transition-all text-left overflow-hidden relative ${
              theme.id === t.id 
                ? 'border-[var(--theme-accent)] shadow-lg scale-[1.02]' 
                : 'border-transparent hover:border-[var(--theme-accent)]/30 bg-black/5'
            }`}
          >
            <div 
              className="flex flex-col items-start justify-between h-24 p-3 rounded-lg relative"
              style={{ backgroundColor: t.colors.bgDark, color: t.colors.textDark }}
            >
              <div className="flex justify-between items-start w-full">
                <span className="font-semibold text-xs tracking-tight uppercase">{t.name}</span>
                {theme.id === t.id && (
                  <div className="w-5 h-5 bg-[var(--theme-accent)] rounded-full flex items-center justify-center text-white">
                    <CHECK_ICON_SVG />
                  </div>
                )}
              </div>
            
              <div className="flex space-x-1.5 mt-auto">
                <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: t.colors.primary }}></div>
                <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: t.colors.secondary }}></div>
                <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: t.colors.accent }}></div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThemeSwitcher;