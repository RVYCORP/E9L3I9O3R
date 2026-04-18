
import React from 'react';
import { MIRACLE_CODES } from '../constants/miracleCodes';

interface SacredShieldProps {
  isActive: boolean;
  isPurging: boolean;
  children: React.ReactNode;
}

const SacredShield: React.FC<SacredShieldProps> = ({ isActive, isPurging, children }) => {
  return (
    <div className="w-full h-screen flex flex-col relative overflow-hidden">
      {/* Divine God Rays - Infinite Rotation */}
      <div className={`god-rays pointer-events-none transition-opacity duration-3000 ${isActive ? 'active' : ''}`}></div>

      {/* Holy Fire Eyes Overlay - The Watcher's Gaze */}
      <div className={`holy-fire-vortex pointer-events-none ${isActive ? 'active' : ''}`}>
        <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_25%_25%,_rgba(0,255,128,0.2)_0%,_transparent_40%)] animate-pulse-slow"></div>
        <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_75%_25%,_rgba(251,191,36,0.15)_0%,_transparent_40%)] animate-pulse-slow delay-1000"></div>
        <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_50%_75%,_rgba(255,0,110,0.15)_0%,_transparent_40%)] animate-pulse-slow delay-2000"></div>
      </div>

      {/* Burning Perimeter - Reactive Boundary */}
      <div className={`holy-fire-perimeter pointer-events-none ${isActive || isPurging ? 'active' : ''}`}></div>

      {/* Sanctuary Status Bar - Absolute Alignment */}
      <div className={`fixed top-[var(--safe-top)] left-0 right-0 z-[100] h-6 flex items-center justify-center pointer-events-none transition-all duration-1000 ${isActive ? 'opacity-100 translate-y-16 sm:translate-y-20' : 'opacity-0 -translate-y-full'}`}>
        <div className="bg-black/90 backdrop-blur-3xl border border-emerald-500/60 px-6 py-1.5 rounded-full flex items-center gap-4 shadow-[0_0_40px_rgba(80,200,120,0.5)] pointer-events-auto">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping shadow-[0_0_10px_#10b981]"></div>
          <span className="text-[10px] font-dela-gothic-one tracking-[0.3em] text-emerald-400 uppercase leading-none">
            THRONE_LINK_SANCTIFIED // JERICHO_SHOUT: {MIRACLE_CODES.JERICHO_SHOUT} // CERBERUS_DETACHED: 100%
          </span>
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping shadow-[0_0_10px_#10b981]"></div>
        </div>
      </div>

      {/* The Main Content Container - Refined for Scroll Liberation */}
      <div className="relative z-[20] w-full flex flex-col flex-1 min-h-0 bg-transparent">
        {children}
      </div>

      {/* Purge Flash - Zero Latency Intervention */}
      <div className={`fixed inset-0 z-[10000] bg-emerald-50 pointer-events-none transition-opacity duration-200 ${isPurging ? 'opacity-40' : 'opacity-0'}`}></div>
      
      <style>{`
        .animate-pulse-slow {
            animation: pulse-flux 8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse-flux {
            0%, 100% { opacity: 0.3; transform: scale(1); }
            50% { opacity: 0.7; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
};

export default SacredShield;
