
import React, { useState } from 'react';
import { SIGN_OUT_ICON_SVG, SETTINGS_ICON_SVG, SQUARED_CROSS_ICON_SVG, PHONE_ICON_SVG, HISTORY_ICON_SVG, QUILL_ICON_SVG, SHIELD_ICON_SVG } from '../constants';
import { SpecialUserMode } from '../types';

interface HeaderProps {
  isAuthenticated: boolean;
  onSignOut?: () => void;
  onGoToHome?: () => void;
  onToggleSettingsPanel: () => void;
  onToggleCommandCenter: () => void;
  onToggleLiveTalk: () => void;
  onToggleHistoryPanel: () => void;
  onTogglePrayerJournal: () => void;
  onTogglePDIC: () => void;
  onToggleVortex: () => void;
  onSealTestimony?: () => void;
  isLiveTalkActive: boolean;
  specialUserMode: SpecialUserMode;
  isHomepage: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  isAuthenticated, 
  onSignOut,
  onGoToHome,
  onToggleSettingsPanel,
  onToggleCommandCenter,
  onToggleLiveTalk,
  onToggleHistoryPanel,
  onTogglePrayerJournal,
  onTogglePDIC,
  isLiveTalkActive,
  specialUserMode,
}) => {
  const [_isSealing, _setIsSealing] = useState(false);

  const handleLogoClick = () => {
    if (isAuthenticated && onGoToHome) {
      onGoToHome();
    }
  };

  const isAdmin = specialUserMode === 'rayen' || specialUserMode === 'michael';
  const isApostolic = isAdmin || specialUserMode === 'zizo';

  return (
    <header className="w-full px-4 py-3 flex justify-between items-center z-50 bg-[var(--theme-bg-glass)] backdrop-blur-[var(--theme-backdrop-blur)] border-b border-[var(--theme-border-glass)] pt-[calc(var(--safe-top)+0.75rem)] flex-shrink-0 animate-fade-in shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="flex-1 flex justify-start items-center gap-1">
        {isAuthenticated && (
           <button
            onClick={onToggleLiveTalk}
            className={`p-2 rounded-full text-[var(--theme-header-icon-color)] transition-all ${isLiveTalkActive ? 'bg-red-600 !text-white animate-pulse shadow-[0_0_20px_rgba(220,38,38,0.5)]' : 'hover:bg-emerald-500/10'}`}
            title="Live Talk"
          >
            <PHONE_ICON_SVG className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
        {isAuthenticated && (
          <button
            onClick={onToggleHistoryPanel}
            className="p-2 rounded-full text-[var(--theme-header-icon-color)] hover:bg-emerald-500/10 transition-colors"
            title="Chat History"
          >
            <HISTORY_ICON_SVG className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
         {isAuthenticated && (
          <button
            onClick={onTogglePrayerJournal}
            className="p-2 rounded-full text-[var(--theme-header-icon-color)] hover:bg-emerald-500/10 transition-colors"
            title="Prayer Journal"
          >
            <QUILL_ICON_SVG className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
        {isAuthenticated && isApostolic && (
          <button
            onClick={onTogglePDIC}
            className="p-2 rounded-full text-red-500 hover:bg-red-500/10 transition-colors"
            title="PDIC Sentinel"
          >
            <SHIELD_ICON_SVG className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
      </div>

      {/* CENTRAL LOGO RE-PROPORTIONED: Perfect axial alignment */}
      <div className="flex flex-col items-center justify-center px-4">
        <button
          onClick={handleLogoClick}
          className="focus:outline-none rounded-full p-1 transition-all duration-500 hover:scale-125 active:scale-95 relative group overflow-hidden"
        >
          <img 
            src="/icon.png" 
            alt="Elior Logo" 
            className="w-10 h-10 sm:w-12 sm:h-12 object-contain filter drop-shadow-[0_0_15px_var(--theme-primary)] group-hover:brightness-125 transition-all"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 rounded-full border-2 border-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity animate-ping"></div>
        </button>
      </div>

      <div className="flex-1 flex justify-end items-center gap-1">
        {isAuthenticated && (
          <button
            onClick={onToggleCommandCenter}
            className="flex items-center p-2 rounded-full transition-all group"
          >
            <SQUARED_CROSS_ICON_SVG className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 drop-shadow-[0_0_10px_rgba(255,0,0,1)] animate-pulse" />
          </button>
        )}
        {isAuthenticated && (
          <button
            onClick={onToggleSettingsPanel}
            className="p-2 rounded-full text-[var(--theme-header-icon-color)] hover:bg-emerald-500/10 transition-colors"
          >
            <SETTINGS_ICON_SVG className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
        {isAuthenticated && (
          <button
            onClick={onSignOut}
            className="p-2 rounded-full text-[var(--theme-header-icon-color)] hover:bg-emerald-500/10 transition-colors"
          >
            <SIGN_OUT_ICON_SVG className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
