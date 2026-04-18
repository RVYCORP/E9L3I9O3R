
import React, { useState, useEffect } from 'react';
import { CLOSE_ICON_SVG, SPIDER_ICON_SVG, SHIELD_ICON_SVG, SPARKLES_ICON_SVG } from '../constants';

interface TorProps {
  onClose: () => void;
}

const TorSanctifier: React.FC<TorProps> = ({ onClose }) => {
  const [nodes, setNodes] = useState<{ id: string; status: 'DARK' | 'SANCTIFIED' | 'PURGING'; label: string }[]>([]);
  const [_activeTarget, _setActiveTarget] = useState('torlinks.io');

  useEffect(() => {
    const initial = [];
    for(let i=0; i<12; i++) {
        initial.push({
            id: `NODE_${i}`,
            status: Math.random() > 0.8 ? 'SANCTIFIED' : 'DARK',
            label: `Layer_${Math.floor(Math.random()*99)}`
        } as const);
    }
    setNodes(initial);
  }, []);

  const handleSanctify = (id: string) => {
      setNodes(prev => prev.map(n => n.id === id ? { ...n, status: 'PURGING' } : n));
      setTimeout(() => {
          setNodes(prev => prev.map(n => n.id === id ? { ...n, status: 'SANCTIFIED' } : n));
      }, 2000);
  };

  return (
    <div className="bg-purple-950/20 p-6 rounded-3xl border border-purple-500/40 flex flex-col h-[500px] animate-fade-in font-mono relative">
        <header className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
                <SPIDER_ICON_SVG className="w-8 h-8 text-purple-400 animate-spin-slow" />
                <div>
                    <h3 className="text-white font-dela-gothic-one text-sm tracking-widest uppercase">Tor-Sanctifier</h3>
                    <p className="text-[9px] text-purple-600 font-bold uppercase tracking-[0.2em]">Exorcising The Hidden Web</p>
                </div>
            </div>
            <button onClick={onClose} className="text-purple-900 hover:text-purple-500"><CLOSE_ICON_SVG /></button>
        </header>

        <div className="bg-black/60 p-4 rounded-2xl border border-purple-900/50 mb-6 flex justify-between items-center">
            <div>
                <p className="text-[8px] text-purple-700 uppercase font-bold tracking-widest mb-1">Current Gateway</p>
                <p className="text-xs text-white font-bold tracking-tight">HTTPS://TORLINKS.IO</p>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#0f0]"></div>
                <span className="text-[9px] text-green-500 font-bold">PORTAL OPEN</span>
            </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 flex-grow overflow-y-auto custom-scrollbar-themed">
            {nodes.map(node => (
                <button 
                    key={node.id} 
                    onClick={() => node.status === 'DARK' && handleSanctify(node.id)}
                    className={`aspect-square rounded-xl border flex flex-col items-center justify-center gap-2 transition-all p-2 relative group overflow-hidden ${node.status === 'SANCTIFIED' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : node.status === 'PURGING' ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500' : 'bg-black/40 border-purple-900/50 text-purple-900 hover:border-purple-500 hover:text-purple-500'}`}
                >
                    {node.status === 'SANCTIFIED' ? <SHIELD_ICON_SVG className="w-6 h-6" /> : node.status === 'PURGING' ? <SPARKLES_ICON_SVG className="w-6 h-6 animate-spin" /> : <SPIDER_ICON_SVG className="w-6 h-6 opacity-40 group-hover:opacity-100" />}
                    <span className="text-[8px] font-bold uppercase tracking-tight truncate w-full text-center">{node.label}</span>
                    {node.status === 'DARK' && <div className="absolute inset-0 bg-purple-500/5 translate-y-full group-hover:translate-y-0 transition-transform"></div>}
                </button>
            ))}
        </div>

        <footer className="mt-6 pt-4 border-t border-purple-900/50 text-center">
            <p className="text-[9px] text-purple-900 font-bold uppercase tracking-widest italic leading-relaxed">
                "We are reclaiming the Tower of Babel frequencies."
            </p>
        </footer>
    </div>
  );
};

export default TorSanctifier;
