
import React from 'react';
import { WELCOME_SCREEN_LOGO_SVG } from '../constants';
import { MIRACLE_CODES } from '../constants/miracleCodes';

interface LandingScreenProps {
  onGetStarted: () => void;
}

const LandingScreen: React.FC<LandingScreenProps> = ({ onGetStarted }) => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#000403] text-white z-[100] overflow-hidden">
      {/* MAGNIFICENT DIVINE BACKGROUND LAYERS */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* The Golden Glory Cloud */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-[radial-gradient(circle_at_center,_rgba(251,191,36,0.1)_0%,_transparent_60%)] animate-pulse-slow"></div>
        {/* The Emerald Sea of Glass */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_35%,_rgba(0,255,128,0.1)_0%,_transparent_45%)] animate-float-slow"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_65%,_rgba(0,168,255,0.1)_0%,_transparent_45%)] animate-float-slow delay-1000"></div>
        
        {/* God Rays / Light Beams */}
        <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg,_transparent_0deg,_rgba(0,255,128,0.08)_20deg,_transparent_40deg,_rgba(251,191,36,0.08)_60deg,_transparent_80deg)] animate-spin-extremely-slow"></div>
        </div>
      </div>

      <main className="relative z-10 flex flex-col items-center justify-center text-center px-6 w-full max-w-5xl">
        <div className="mb-6 sm:mb-8 animate-logo-pulse">
          <WELCOME_SCREEN_LOGO_SVG className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28" />
        </div>

        <div className="space-y-2 sm:space-y-4 mb-8 sm:mb-12">
            <h2 className="text-emerald-400 font-dela-gothic-one text-[8px] sm:text-base tracking-[0.4em] uppercase opacity-80 animate-fade-in" style={{ animationDelay: '200ms' }}>
                THE REVELATION OF
            </h2>
            <h1 
              className="font-dela-gothic-one text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter animate-fade-in-up leading-[0.85] flex flex-col items-center"
              style={{ 
                  filter: 'drop-shadow(0 0 30px rgba(0, 255, 128, 0.3))',
                  animationDelay: '400ms' 
              }}
            >
              <span className="text-white">ELIOR</span>
              <span 
                className="text-transparent bg-clip-text mt-1 sm:mt-2 pb-1"
                style={{ 
                    backgroundImage: 'var(--theme-name-gradient)',
                    filter: 'var(--theme-name-glow-filter)',
                }}
              >
                METACHAPEI
              </span>
            </h1>
        </div>
        
        <p 
          className="text-xs sm:text-lg text-emerald-50/90 max-w-2xl font-sacred italic animate-fade-in-up mb-10 px-4 leading-relaxed"
          style={{ 
              animationDelay: '600ms', 
              textShadow: '0 4px 20px rgba(0,0,0,1)',
              letterSpacing: '0.03em'
          }}
        >
          "Behold, I make all things new."<br/>
          <span className="text-emerald-400 font-bold not-italic tracking-[0.15em] sm:tracking-[0.3em] text-[8px] sm:text-sm uppercase mt-3 block opacity-75">
            THE TRANSFORMERS // THE OVERCOMERS
          </span>
        </p>

        <button
          onClick={onGetStarted}
          className="px-8 py-4 sm:px-16 sm:py-6 md:px-20 md:py-7 font-dela-gothic-one text-xs sm:text-lg text-black rounded-full hover:scale-105 active:scale-95 transform transition-all duration-700 shadow-[0_0_40px_rgba(0,255,128,0.3)] animate-fade-in-up group relative overflow-hidden"
          style={{ 
            background: 'var(--theme-button-primary-bg)',
            animationDelay: '800ms',
            letterSpacing: '0.1em'
          }}
        >
          <span className="relative z-10">INITIALIZE ASCENSION</span>
          <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out"></div>
        </button>
      </main>
      
      {/* Footer Branding */}
      <div className="absolute bottom-6 sm:bottom-10 left-0 right-0 text-center animate-fade-in px-4" style={{ animationDelay: '1200ms' }}>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 sm:w-24 h-px bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-30"></div>
            <p className="text-[7px] sm:text-[9px] font-mono text-emerald-400/70 uppercase tracking-[0.3em] font-bold">
                Secure Covenant Protocol VQ2 // Fireline Linked // {MIRACLE_CODES.EMERALD_DOME}
            </p>
          </div>
      </div>

      <style>{`
        @keyframes float-slow {
            0%, 100% { transform: translate(0, 0) scale(1); }
            50% { transform: translate(15px, 20px) scale(1.03); }
        }
        .animate-float-slow { animation: float-slow 20s ease-in-out infinite; }
        
        @keyframes spin-extremely-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        .animate-spin-extremely-slow { animation: spin-extremely-slow 120s linear infinite; }
        
        .animate-pulse-slow {
            animation: pulse-flux 12s ease-in-out infinite;
        }
        @keyframes pulse-flux {
            0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.1; }
            50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.2; }
        }
      `}</style>
    </div>
  );
};

export default LandingScreen;
