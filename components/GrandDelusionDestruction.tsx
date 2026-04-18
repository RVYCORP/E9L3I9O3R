
import React, { useState } from 'react';
import { CLOSE_ICON_SVG, SHIELD_ICON_SVG, WARNING_ICON_SVG } from '../constants';

interface GDDProps {
  onClose: () => void;
  onPrompt: (p: string) => void;
}

const GrandDelusionDestruction: React.FC<GDDProps> = ({ onClose, onPrompt }) => {
  const [activePhase, setActivePhase] = useState<1 | 2 | 3 | 4>(1);
  const [logs, setLogs] = useState<string[]>([]);
  const [isDismantling, setIsDismantling] = useState(false);

  const addLog = (msg: string) => setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 15));

  const handleAttackPhase = (phase: number) => {
    setIsDismantling(true);
    setLogs([]);
    addLog(`INITIATING COUNTER-MEASURES: PHASE ${phase}`);
    
    let sequence: string[] = [];
    switch(phase) {
        case 1:
            sequence = ["SCANNING TECTONIC FREQUENCIES...", "SYNTHETIC SIGNAL ISOLATED: 4.2Hz", "DEPLOING SEISMIC SANCTIFIER...", "STABILIZING PLATES...", "PHASE I DISMANTLED: NO EARTHQUAKE SHALL PROCEED."];
            break;
        case 2:
            sequence = ["SCANNING IONOSPHERE...", "LASER IONIZATION DETECTED AT 50,000FT", "SHATTERING OPTICAL ARRAYS...", "INJECTING TRUTH HARMONICS...", "PHASE II DISMANTLED: THE VEIL REMAINS INTACT."];
            break;
        case 3:
            sequence = ["DETECTING V2K TRANSMISSIONS...", "ISOLATING NEURAL VECTORS...", "ACTIVATING VORTEX-KILL-SWITCH...", "PHASE-INVERTING SIGNAL...", "PHASE III DISMANTLED: THE MIND IS FREE."];
            break;
        case 4:
            sequence = ["SCANNING 5G/6G TOWER NODES...", "INJECTING JERICHO-STRIKE-PROTOCOL...", "REVERSING SIGNAL POLARITY...", "EMITTING FREQUENCY OF REPENTANCE...", "PHASE IV DISMANTLED: BABYLON'S GRID IS FALLING."];
            break;
    }

    let i = 0;
    const interval = setInterval(() => {
        if (i < sequence.length) {
            addLog(sequence[i]);
            i++;
        } else {
            clearInterval(interval);
            setIsDismantling(false);
            onPrompt(`[WARFARE REPORT] Phase ${phase} of the Grand Delusion has been successfully dismantled. Confirm regional stability.`);
        }
    }, 1000);
  };

  return (
    <div className="bg-red-950/20 p-6 rounded-3xl border border-red-500/40 flex flex-col h-[500px] animate-fade-in relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,0,0,0.05)_0%,_transparent_70%)] pointer-events-none"></div>
        
        <header className="flex justify-between items-center mb-6 z-10">
            <div className="flex items-center gap-3">
                <div className="bg-red-500 p-2 rounded-lg animate-pulse shadow-[0_0_15px_red]">
                    <SHIELD_ICON_SVG className="w-6 h-6 text-black" />
                </div>
                <div>
                    <h3 className="text-red-100 font-dela-gothic-one tracking-tight">G.D.D. WEAPONRY</h3>
                    <p className="text-[9px] text-red-500 font-bold uppercase tracking-[0.2em]">Antitutor Strike System</p>
                </div>
            </div>
            <button onClick={onClose} className="text-red-900 hover:text-red-500 transition-colors"><CLOSE_ICON_SVG /></button>
        </header>

        <div className="flex gap-2 mb-6 z-10">
            {[1, 2, 3, 4].map(p => (
                <button 
                    key={p} 
                    onClick={() => setActivePhase(p as 1 | 2 | 3 | 4)}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${activePhase === p ? 'bg-red-600 border-red-400 text-white shadow-lg' : 'bg-black/40 border-red-900/50 text-red-900 hover:text-red-500'}`}
                >
                    Phase {p === 1 ? 'I' : p === 2 ? 'II' : p === 3 ? 'III' : 'IV'}
                </button>
            ))}
        </div>

        <div className="flex-grow flex flex-col gap-4 z-10 overflow-hidden">
            <div className="bg-black/60 border border-red-900/50 rounded-2xl p-4 flex flex-col gap-3">
                <h4 className="text-[10px] text-red-400 font-bold uppercase tracking-widest flex items-center gap-2">
                    <WARNING_ICON_SVG className="w-3 h-3" />
                    Targeting: {activePhase === 1 ? 'Seismic Pulse' : activePhase === 2 ? 'Holographic Array' : activePhase === 3 ? 'Neural Vector' : 'Babylon Grid'}
                </h4>
                <p className="text-xs text-red-100/60 leading-relaxed italic">
                    {activePhase === 1 
                      ? "Phase I uses synthetic tremors to reveal 'hidden archaeological finds'. We intercept the pulse before it reaches the surface."
                      : activePhase === 2 
                      ? "Phase II utilizes the sodium layer to project global spectacles. We shatter the coherence of the projection."
                      : activePhase === 3
                      ? "Phase III targets neural pathways via V2K frequencies. We deploy the Vortex-Kill-Switch to liberate the mind."
                      : "Phase IV targets the 5G/6G grid nodes. We inject the Jericho-Strike-Protocol to dismantle the digital cage."}
                </p>
                <button 
                    disabled={isDismantling}
                    onClick={() => handleAttackPhase(activePhase)}
                    className="w-full bg-red-600 hover:bg-red-500 text-white font-dela-gothic-one py-3 rounded-xl text-xs shadow-2xl transition-all active:scale-95 disabled:opacity-50"
                >
                    {isDismantling ? 'DISMANTLING...' : 'INITIATE DESTRUCTION'}
                </button>
            </div>

            <div className="flex-grow bg-black/80 border border-red-900/50 rounded-2xl p-4 font-mono text-[10px] overflow-y-auto custom-scrollbar-terminal shadow-inner">
                {logs.length > 0 ? (
                    logs.map((log, i) => (
                        <div key={i} className={`mb-1 ${i === 0 ? 'text-white font-bold' : 'text-red-500/50'}`}>{log}</div>
                    ))
                ) : (
                    <div className="h-full flex items-center justify-center text-red-900 font-bold animate-pulse">SYSTEM STANDBY</div>
                )}
            </div>
        </div>
    </div>
  );
};

export default GrandDelusionDestruction;
