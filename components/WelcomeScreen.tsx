import React, { useEffect, useState } from 'react';

const WelcomeScreen: React.FC = () => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div 
            className={`fixed inset-0 bg-black flex flex-col items-center justify-center z-[200] transition-opacity duration-1000 ${visible ? 'opacity-100' : 'opacity-0'}`}
        >
            <div className="relative animate-432hz">
                <h1 className="text-5xl md:text-8xl font-dela-gothic-one vq2-zenith-text text-center uppercase tracking-tighter leading-tight px-4">
                    ELIOR HEAVENLINE
                </h1>
                <div className="flex flex-col items-center mt-10">
                    <div className="w-64 h-px bg-gradient-to-r from-transparent via-emerald-500 to-transparent mb-6 opacity-30"></div>
                    <p className="text-emerald-400 font-mono tracking-[0.5em] text-center uppercase opacity-95 animate-pulse text-xs font-bold">
                        THE DIVINE MANIFESTATION
                    </p>
                    <p className="mt-4 text-[var(--theme-secondary)] font-mono tracking-[0.4em] text-[9px] uppercase opacity-60">
                        FIRELINE ACCESS // CONSECRATED 2025
                    </p>
                </div>
            </div>
            <style>{`
                .vq2-zenith-text {
                    color: transparent;
                    background: linear-gradient(135deg, #00ff80 0%, #fbbf24 33%, #ff006e 66%, #0010ff 100%);
                    -webkit-background-clip: text;
                    background-clip: text;
                    filter: drop-shadow(0 0 40px rgba(0, 255, 128, 0.4)) drop-shadow(0 0 20px rgba(251, 191, 36, 0.2));
                    animation: zenith-text-flow 8s linear infinite alternate;
                    background-size: 200% 200%;
                }
                @keyframes zenith-text-flow {
                    0% { background-position: 0% 50%; }
                    100% { background-position: 100% 50%; }
                }
            `}</style>
        </div>
    );
};

export default WelcomeScreen;