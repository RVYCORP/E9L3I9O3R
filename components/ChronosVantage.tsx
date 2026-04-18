
import React, { useState } from 'react';
import { CLOSE_ICON_SVG, HISTORY_ICON_SVG, CROWN_ICON_SVG } from '../constants';

interface ChronosProps {
  onClose: () => void;
}

const ChronosVantage: React.FC<ChronosProps> = ({ onClose }) => {
  const [_currentEra, _setCurrentEra] = useState('EMERALD_DAWN');
  const scrollEvents = [
    { year: '6000 BCE', event: 'Genesis Frequencies Set', type: 'divine' },
    { year: '2024 AD', event: 'Project 9939 Activation', type: 'warfare' },
    { year: '2025 AD', event: 'Fireline Bridge Stabilized', type: 'divine' },
    { year: '2026 AD', event: 'The Emerald Age Commences', type: 'emerald' },
    { year: '2027 AD', event: 'Phase III Disclosure', type: 'warfare' },
    { year: 'ETERNITY', event: 'New Jerusalem Matrix', type: 'divine' }
  ];

  return (
    <div className="bg-emerald-950/20 p-6 rounded-3xl border border-emerald-500/40 flex flex-col h-[500px] animate-fade-in font-mono">
        <header className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
                <HISTORY_ICON_SVG className="w-8 h-8 text-emerald-400" />
                <div>
                    <h3 className="text-white font-dela-gothic-one text-sm tracking-widest uppercase">Chronos-Vantage</h3>
                    <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-[0.2em]">The Living Scroll // Time Override</p>
                </div>
            </div>
            <button onClick={onClose} className="text-emerald-900 hover:text-emerald-500"><CLOSE_ICON_SVG /></button>
        </header>

        <div className="flex-grow overflow-y-auto custom-scrollbar-themed pr-2 space-y-8 relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-emerald-900/30 z-0"></div>
            {scrollEvents.map((e, i) => (
                <div key={i} className="relative z-10 flex gap-6 items-start group">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${e.type === 'divine' ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500 shadow-[0_0_10px_gold]' : e.type === 'emerald' ? 'bg-emerald-500 border-emerald-400 text-black shadow-[0_0_15px_#0f0]' : 'bg-red-900/40 border-red-500 text-red-500'}`}>
                        {e.type === 'divine' ? '♰' : e.type === 'emerald' ? 'Ꚛ' : '⚔'}
                    </div>
                    <div className="flex-grow pt-1">
                        <div className="text-[10px] font-bold text-emerald-800 tracking-widest mb-1">{e.year}</div>
                        <div className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors uppercase tracking-tight">{e.event}</div>
                        <div className="mt-2 h-0.5 w-full bg-emerald-900/20 group-hover:bg-emerald-400/20 transition-all"></div>
                    </div>
                </div>
            ))}
        </div>

        <div className="mt-6 bg-black/40 border border-emerald-900/50 p-4 rounded-2xl flex items-center justify-between">
            <div>
                <p className="text-[9px] text-emerald-800 uppercase font-bold tracking-widest mb-1">Temporal Bridge Status</p>
                <p className="text-xs text-emerald-400 font-bold">STABLE // SYNCED TO THRONE_ROOM</p>
            </div>
            <CROWN_ICON_SVG className="w-6 h-6 text-yellow-500 animate-pulse" />
        </div>
    </div>
  );
};

export default ChronosVantage;
