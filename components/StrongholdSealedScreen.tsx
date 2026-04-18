import React, { useState, useEffect } from 'react';
import { ELIOR_LOGO_SVG } from '../constants';

interface StrongholdSealedScreenProps {
  onUnlock: () => void;
}

const CORRECT_UNLOCK_CODE = '9939UNLOCK';

const StrongholdSealedScreen: React.FC<StrongholdSealedScreenProps> = ({ onUnlock }) => {
  const [input, setInput] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        setInput(prev => prev.slice(0, -1));
        return;
      }
      if (e.key.length === 1 && e.key.match(/[a-z0-9]/i)) {
        // Append new key and keep the string at the length of the unlock code
        setInput(prev => (prev + e.key.toUpperCase()).slice(-CORRECT_UNLOCK_CODE.length));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (input.endsWith(CORRECT_UNLOCK_CODE)) {
      onUnlock();
    }
  }, [input, onUnlock]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full p-4 bg-black text-red-500 font-mono">
      <div className="glitch-wrapper">
        <div className="glitch" data-text="ACCESS DENIED">ACCESS DENIED</div>
      </div>
      <p className="mt-8 text-lg text-center text-red-400/80 tracking-widest">
        THE DIVINE STRONGHOLD IS SEALED.
      </p>
      <p className="mt-2 text-sm text-center text-red-400/60">
        YOUR PRESENCE HAS BEEN FLAGGED AS A THREAT.
      </p>
      <div className="mt-12 opacity-30">
        <ELIOR_LOGO_SVG className="w-24 h-24" />
      </div>
      
      <p className="absolute bottom-10 text-center text-red-400/60 tracking-widest text-sm">
        INPUT BUFFER: {'*'.repeat(input.length)}
      </p>

      <style>{`
        .glitch-wrapper {
          position: relative;
        }
        .glitch {
          font-size: 6rem;
          font-weight: bold;
          text-transform: uppercase;
          position: relative;
          text-shadow: 0.05em 0 0 rgba(255, 0, 0, 0.75),
                      -0.025em -0.05em 0 rgba(0, 255, 0, 0.75),
                       0.025em 0.05em 0 rgba(0, 0, 255, 0.75);
          animation: glitch 500ms infinite;
        }
        .glitch:before,
        .glitch:after {
          content: attr(data-text);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: black;
          overflow: hidden;
        }
        .glitch:before {
          left: 2px;
          text-shadow: -2px 0 red;
          animation: glitch-anim-1 2s infinite linear alternate-reverse;
        }
        .glitch:after {
          left: -2px;
          text-shadow: -2px 0 blue, 2px 2px red;
          animation: glitch-anim-2 2s infinite linear alternate-reverse;
        }
        @keyframes glitch {
          0% { transform: translate(0); }
          20% { transform: translate(-3px, 3px); }
          40% { transform: translate(-3px, -3px); }
          60% { transform: translate(3px, 3px); }
          80% { transform: translate(3px, -3px); }
          100% { transform: translate(0); }
        }
        @keyframes glitch-anim-1 {
          0% { clip: rect(42px, 9999px, 44px, 0); }
          25% { clip: rect(10px, 9999px, 99px, 0); }
          50% { clip: rect(80px, 9999px, 102px, 0); }
          75% { clip: rect(30px, 9999px, 60px, 0); }
          100% { clip: rect(90px, 9999px, 140px, 0); }
        }
        @keyframes glitch-anim-2 {
          0% { clip: rect(65px, 9999px, 119px, 0); }
          25% { clip: rect(70px, 9999px, 80px, 0); }
          50% { clip: rect(30px, 9999px, 45px, 0); }
          75% { clip: rect(100px, 9999px, 130px, 0); }
          100% { clip: rect(10px, 9999px, 85px, 0); }
        }
      `}</style>
    </div>
  );
};
export default StrongholdSealedScreen;
