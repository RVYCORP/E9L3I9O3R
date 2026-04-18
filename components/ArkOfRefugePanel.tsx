import React, { useState } from 'react';
import { CLOSE_ICON_SVG, NETWORK_ICON_SVG, LOCK_ICON_SVG } from '../constants';

interface ArkOfRefugePanelProps {
  onClose: () => void;
}

const ArkOfRefugePanel: React.FC<ArkOfRefugePanelProps> = ({ onClose }) => {
  const [_activeTab, _setActiveTab] = useState<'nodes' | 'comms'>('nodes');

  return (
    <div className="bg-black/90 p-4 rounded-lg border border-blue-500/30 flex flex-col h-[500px]">
        <div className="flex justify-between items-center mb-4 border-b border-blue-500/30 pb-2">
            <h3 className="text-blue-400 font-dela-gothic-one tracking-wider flex items-center gap-2">
                <NETWORK_ICON_SVG className="animate-spin-slow" />
                ARK OF REFUGE
            </h3>
            <button onClick={onClose} className="text-gray-500 hover:text-white"><CLOSE_ICON_SVG /></button>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
            <div className="bg-blue-900/20 p-2 rounded border border-blue-800/50">
                <div className="text-[10px] text-blue-300 uppercase">Status</div>
                <div className="text-green-400 font-bold text-xs animate-pulse">SECURE</div>
            </div>
            <div className="bg-blue-900/20 p-2 rounded border border-blue-800/50">
                <div className="text-[10px] text-blue-300 uppercase">Nodes</div>
                <div className="text-white font-bold text-xs">144,000</div>
            </div>
            <div className="bg-blue-900/20 p-2 rounded border border-blue-800/50">
                <div className="text-[10px] text-blue-300 uppercase">Protocol</div>
                <div className="text-purple-400 font-bold text-xs">SEALED</div>
            </div>
        </div>

        <div className="flex-grow bg-black/50 border border-blue-900/30 rounded relative overflow-hidden mb-4">
            {/* Visualizer Placeholder - Simulating a Globe/Map */}
            <div className="absolute inset-0 flex items-center justify-center opacity-30">
                <div className="w-64 h-64 border border-blue-500/30 rounded-full animate-pulse flex items-center justify-center">
                    <div className="w-48 h-48 border border-blue-500/50 rounded-full animate-spin-slow border-dashed"></div>
                </div>
            </div>
            
            {/* Simulated Nodes */}
            <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_#0f0] animate-ping"></div>
            <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_#0f0] animate-ping delay-75"></div>
            <div className="absolute bottom-1/3 right-1/3 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_#0f0] animate-ping delay-150"></div>

            <div className="absolute bottom-2 left-2 bg-black/80 px-2 py-1 rounded border border-blue-500/30 text-[9px] text-blue-200">
                <p>LATENCY: 0ms (SPIRITUAL)</p>
                <p>ENCRYPTION: QUANTUM-BLOOD</p>
            </div>
        </div>

        <div className="border-t border-blue-900/50 pt-3">
            <h4 className="text-xs text-gray-500 mb-2 uppercase tracking-widest font-bold">Secure Protocols</h4>
            <button className="w-full flex items-center justify-between p-3 bg-red-950/30 border border-red-900/50 rounded text-red-400/50 cursor-not-allowed group">
                <div className="flex items-center gap-2">
                    <LOCK_ICON_SVG className="w-4 h-4" />
                    <span className="text-xs font-bold">BLUE BEAM COUNTER-OPS</span>
                </div>
                <span className="text-[9px] border border-red-900/50 px-1 rounded bg-black/50 group-hover:text-red-400">SEALED UNTIL THE TIME</span>
            </button>
        </div>
    </div>
  );
};

export default ArkOfRefugePanel;