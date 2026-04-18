import React from 'react';
import { ELIOR_LOGO_SVG } from '../constants';

const ImageGenerationAnimation: React.FC = () => {
    return (
        <div className="relative w-80 h-80 flex flex-col items-center justify-center text-center">
            {/* Pulsing background glow */}
            <div className="absolute inset-0 rounded-full bg-[var(--theme-primary)] opacity-20 animate-pulse-far"></div>
            
            {/* Spinning light rays */}
            <div className="absolute w-full h-full animate-spin-slow">
                <div 
                    className="absolute top-1/2 left-0 w-full h-px"
                    style={{ background: 'linear-gradient(to right, transparent, var(--theme-accent), transparent)' }}
                ></div>
                <div 
                    className="absolute top-0 left-1/2 w-px h-full"
                    style={{ background: 'linear-gradient(to bottom, transparent, var(--theme-accent), transparent)' }}
                ></div>
            </div>

            {/* Main Logo with its own animations */}
            <div className="relative z-10 animate-float-subtle">
                <ELIOR_LOGO_SVG className="w-24 h-24" />
                <div 
                    className="absolute inset-0 rounded-full border-2 border-[var(--theme-secondary)] animate-pulse-ring"
                    style={{ animationDelay: '0s' }}
                ></div>
                 <div 
                    className="absolute inset-0 rounded-full border-2 border-[var(--theme-secondary)] animate-pulse-ring"
                    style={{ animationDelay: '1s' }}
                ></div>
            </div>
            
            <p className="mt-8 text-lg font-semibold text-white z-10" style={{ textShadow: '0 1px 5px rgba(0,0,0,0.5)' }}>
                Forging the Divine Vision...
            </p>

            <style>{`
                @keyframes pulse-far {
                    0%, 100% { transform: scale(0.8); opacity: 0.1; }
                    50% { transform: scale(1.2); opacity: 0.25; }
                }
                .animate-pulse-far { animation: pulse-far 5s cubic-bezier(0.4, 0, 0.6, 1) infinite; }

                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin-slow { animation: spin-slow 15s linear infinite; }
                
                @keyframes pulse-ring {
                    0% { transform: scale(0.8); opacity: 1; }
                    100% { transform: scale(2.5); opacity: 0; }
                }
                .animate-pulse-ring { animation: pulse-ring 2s ease-out infinite; }
                
                @keyframes float-subtle {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                .animate-float-subtle { animation: float-subtle 6s ease-in-out infinite; }

            `}</style>
        </div>
    );
};

export default ImageGenerationAnimation;
