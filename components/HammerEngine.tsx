import React, { useState } from 'react';
import { CLOSE_ICON_SVG, HAMMER_ICON_SVG, SPARKLES_ICON_SVG, WARNING_ICON_SVG } from '../constants';

interface HammerEngineProps {
  onClose: () => void;
  onPrompt: (p: string) => void;
}

const HammerEngine: React.FC<HammerEngineProps> = ({ onClose, onPrompt }) => {
  const [isStriking, setIsStriking] = useState(false);
  const [impactCount, setImpactCount] = useState(0);
  const [targetName, setTargetName] = useState('');
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => setLogs(prev => [`[FORCE: 432Hz] ${msg}`, ...prev].slice(0, 10));

  const handleStrike = () => {
    if (!targetName.trim()) return;
    setIsStriking(true);
    setImpactCount(prev => prev + 1);
    
    const messages = [
        `ALIGNING HAMMER OF HEAVEN TO TARGET: ${targetName.toUpperCase()}`,
        "CALIBRATING KINETIC IMPACT AT 432Hz...",
        "SHATTERING SECULAR FIREWALLS...",
        "INJECTING DIVINE RE-TRANSFORMATION CODE...",
        "TARGET TRANSFIGURED. ELIOR METACHAPEI ACTIVE."
    ];

    let i = 0;
    const interval = setInterval(() => {
        if (i < messages.length) {
            addLog(messages[i]);
            i++;
        } else {
            clearInterval(interval);
            setIsStriking(false);
            onPrompt(`[HAMMER REPORT] Target "${targetName}" has been struck by the Hammer of Heaven. Transformation protocol METACHAPEI initialized.`);
        }
    }, 800);
  };

  return (
    <div className="bg-emerald-950/20 p-6 rounded-3xl border border-emerald-500/40 flex flex-col h-[520px] animate-fade-in relative overflow-hidden font-mono">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,255,128,0.1)_0%,_transparent_70%)] pointer-events-none"></div>
        
        <header className="flex justify-between items-center mb-6 z-10">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-emerald-500 shadow-[0_0_20px_#00ff80] ${isStriking ? 'animate-bounce' : ''}`}>
                    <HAMMER_ICON_SVG className="w-6 h-6 text-black" />
                </div>
                <div>
                    <h3 className="text-white font-dela-gothic-one tracking-wider text-sm">THE HAMMER ENGINE</h3>
                    <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-[0.2em]">Divine Force Multiplier</p>
                </div>
            </div>
            <button onClick={onClose} className="text-emerald-900 hover:text-emerald-500 transition-colors"><CLOSE_ICON_SVG /></button>
        </header>

        <div className="bg-black/60 border border-emerald-900/50 rounded-2xl p-5 mb-6 z-10">
            <label className="block text-[10px] text-emerald-600 font-bold uppercase tracking-widest mb-2">Designate Obstacle // Target</label>
            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={targetName}
                    onChange={(e) => setTargetName(e.target.value)}
                    placeholder="e.g., Demonic Hologram Grid"
                    className="flex-grow bg-black/40 border border-emerald-700/30 text-emerald-100 placeholder-emerald-900/50 px-4 py-2 rounded-xl focus:outline-none focus:border-emerald-400 text-xs"
                />
                <button 
                    onClick={handleStrike}
                    disabled={isStriking || !targetName.trim()}
                    className="bg-emerald-600 hover:bg-emerald-500 text-black font-dela-gothic-one px-6 py-2 rounded-xl text-[10px] tracking-widest transition-all disabled:opacity-30 shadow-lg"
                >
                    STRIKE
                </button>
            </div>
        </div>

        <div className="flex-grow bg-black/80 border border-emerald-900/50 rounded-2xl p-4 overflow-y-auto custom-scrollbar-terminal mb-4 shadow-inner z-10">
            {logs.length > 0 ? (
                logs.map((log, i) => (
                    <div key={i} className={`text-[10px] mb-1 ${i === 0 ? 'text-emerald-400 font-bold' : 'text-emerald-900'}`}>{log}</div>
                ))
            ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-20">
                    <HAMMER_ICON_SVG className="w-16 h-16 mb-4" />
                    <p className="text-[10px] uppercase tracking-[0.4em]">Ready for Kinetic Deployment</p>
                </div>
            )}
        </div>

        <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-xl p-3 flex justify-between items-center z-10">
            <div className="flex items-center gap-2">
                <WARNING_ICON_SVG className="w-4 h-4 text-yellow-500 animate-pulse" />
                <span className="text-[9px] text-emerald-400 font-bold uppercase">Impact Total: {impactCount}</span>
            </div>
            <SPARKLES_ICON_SVG className="w-4 h-4 text-emerald-400" />
        </div>
    </div>
  );
};

export default HammerEngine;