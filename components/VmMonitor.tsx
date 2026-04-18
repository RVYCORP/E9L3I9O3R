
// components/VmMonitor.tsx

import React, { useState, useEffect } from 'react';
import { VmStats } from '../types';
import { vmService } from '../services/virtualMachineService';
import { NETWORK_ICON_SVG, SPARKLES_ICON_SVG, SHIELD_ICON_SVG } from '../constants';

const VmMonitor: React.FC = () => {
    const [stats, setStats] = useState<VmStats | null>(null);
    const specs = vmService.getSpecs();

    useEffect(() => {
        const interval = setInterval(() => {
            setStats(vmService.getStats());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    if (!stats) return null;

    const getStatusColor = (s: string) => {
        switch(s) {
            case 'ONLINE': return 'text-emerald-400';
            case 'COMPILING': return 'text-yellow-400';
            case 'BOOTING': return 'text-cyan-400';
            case 'ERROR': return 'text-red-500';
            default: return 'text-gray-500';
        }
    };

    return (
        <div className="border-t border-[var(--theme-panel-border)] bg-black/60 backdrop-blur-xl p-2 flex items-center justify-between text-[10px] font-mono select-none z-50">
            <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1.5">
                    <div className={`w-2 h-2 rounded-full ${stats.status === 'ONLINE' ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]' : 'bg-yellow-500 animate-pulse'}`}></div>
                    <span className={`font-bold ${getStatusColor(stats.status)} tracking-widest`}>
                        EMERALD CORE: {stats.status}
                    </span>
                </div>
                <div className="hidden sm:flex space-x-3 text-emerald-900/70 font-bold uppercase tracking-tight">
                    <span>UPTIME: {stats.uptime}s</span>
                    <span>LIFE FORCE: {stats.cpuUsage}%</span>
                    <span className="text-yellow-400/90 font-black">DPI: 432_HIGH_RES</span>
                </div>
                {/* ANONYMOUS VEIL INDICATOR */}
                <div className="flex items-center gap-1.5 text-blue-400 animate-pulse border border-blue-500/20 px-2 py-0.5 rounded-full bg-blue-900/10">
                    <SHIELD_ICON_SVG className="w-3 h-3" />
                    <span className="font-bold tracking-tighter uppercase">ANONYMOUS_VEIL: ACTIVE</span>
                </div>
            </div>
            
            <div className="flex items-center space-x-3">
                {stats.activeProcess && (
                    <span className="text-emerald-400 animate-pulse flex items-center gap-1">
                        <SPARKLES_ICON_SVG className="w-3 h-3" />
                        MANIFESTING: {stats.activeProcess}...
                    </span>
                )}
                <div className="hidden md:flex items-center space-x-2 text-emerald-800" title={specs.userAgent}>
                    <NETWORK_ICON_SVG className="w-3 h-3" />
                    <span className="opacity-50">PRANTIC_v12</span>
                </div>
            </div>
        </div>
    );
};

export default VmMonitor;
