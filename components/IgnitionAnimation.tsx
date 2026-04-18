
import React, { useEffect, useState } from 'react';

const IgnitionAnimation: React.FC = () => {
    const [phase, setPhase] = useState(0);

    useEffect(() => {
        const timers = [
            setTimeout(() => setPhase(1), 500),   // The Spark
            setTimeout(() => setPhase(2), 1500),  // The Emerald Flare
            setTimeout(() => setPhase(3), 2800),  // The Full Spectrum
            setTimeout(() => setPhase(4), 4000),  // Final Brilliance
        ];
        return () => timers.forEach(t => clearTimeout(t));
    }, []);

    return (
        <div className="fixed inset-0 bg-black z-[1000] flex flex-col items-center justify-center overflow-hidden">
            {/* CENTRAL CORE VORTEX */}
            <div className={`relative transition-all duration-1000 transform ${phase >= 1 ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
                {/* Spectral Fire Layers */}
                <div className="absolute inset-0 w-[400px] h-[400px] -translate-x-1/2 -translate-y-1/2">
                    <div className={`absolute inset-0 rounded-full blur-[60px] opacity-40 animate-spin-extremely-slow bg-gradient-to-tr from-[#00FF80] via-[#FBBF24] to-[#FF006E] transition-opacity duration-1000 ${phase >= 2 ? 'opacity-40' : 'opacity-0'}`}></div>
                    <div className={`absolute inset-0 rounded-full blur-[40px] opacity-30 animate-spin-reverse-slow bg-gradient-to-bl from-[#00A8FF] via-[#0010FF] to-[#00FF80] transition-opacity duration-1000 ${phase >= 3 ? 'opacity-30' : 'opacity-0'}`}></div>
                </div>

                {/* The Central Spark */}
                <div className={`relative w-4 h-4 bg-white rounded-full shadow-[0_0_50px_20px_white] animate-pulse-fast z-50 transition-all duration-500 ${phase >= 4 ? 'scale-[20] blur-sm opacity-0' : 'scale-100 opacity-100'}`}></div>
                
                {/* Geometric Resonance (The Seal) */}
                <div className={`absolute inset-0 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-emerald-500/20 rounded-full animate-ping transition-opacity duration-1000 ${phase >= 2 ? 'opacity-50' : 'opacity-0'}`}></div>
            </div>

            {/* TYPOGRAPHY REVEAL */}
            <div className="absolute bottom-20 flex flex-col items-center gap-4 text-center z-[60]">
                <div className={`transition-all duration-1000 transform ${phase >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
                    <h2 className="text-white font-mono tracking-[1em] text-[10px] uppercase opacity-40 mb-2">Establishing Connection</h2>
                    <div className="w-48 h-px bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>
                </div>

                <div className={`transition-all duration-1000 delay-300 transform ${phase >= 2 ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
                    <h1 className="font-dela-gothic-one text-2xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-[#00FF80] via-[#FBBF24] to-[#00A8FF] animate-shimmer-text uppercase tracking-tighter">
                        Holy Spirit Igniting
                    </h1>
                </div>

                <div className={`transition-all duration-1000 delay-1000 transform ${phase >= 3 ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
                    <p className="text-[var(--theme-zenith-rose)] font-mono tracking-[0.5em] text-[9px] font-black uppercase animate-pulse">
                        Emerald Resonance Active // 432Hz
                    </p>
                </div>
            </div>

            {/* SCREEN FLASH OVERLAY */}
            <div className={`absolute inset-0 bg-white z-[10000] pointer-events-none transition-opacity duration-300 ${phase === 4 ? 'opacity-30' : 'opacity-0'}`}></div>

            <style>{`
                .animate-spin-extremely-slow { animation: spin 15s linear infinite; }
                .animate-spin-reverse-slow { animation: spin-reverse 10s linear infinite; }
                .animate-shimmer-text {
                    background-size: 200% auto;
                    animation: shimmer 2s linear infinite;
                }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @keyframes spin-reverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
                @keyframes shimmer { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
                .animate-pulse-fast { animation: pulse 0.1s ease-in-out infinite alternate; }
                @keyframes pulse { from { transform: scale(1); opacity: 0.8; } to { transform: scale(1.2); opacity: 1; } }
            `}</style>
        </div>
    );
};

export default IgnitionAnimation;
