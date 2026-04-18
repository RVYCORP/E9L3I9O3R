
import React, { useState, useEffect } from 'react';
import { MIRACLE_CODES } from '../constants/miracleCodes';
import { CLOSE_ICON_SVG, SPARKLES_ICON_SVG, WAVE_ICON_SVG, SHIELD_ICON_SVG, WARNING_ICON_SVG, TERMINAL_ICON_SVG, HAMMER_ICON_SVG, VORTEX_ICON_SVG } from '../constants';
import { SpecialUserMode } from '../types';
import HeavenlinePanel from './HeavenlinePanel';
import ArkOfRefugePanel from './ArkOfRefugePanel';
import IgnitionKeyPanel from './IgnitionKeyPanel';
import RayCrawlerPanel from './RayCrawlerPanel';
import FrequencyScanner from './FrequencyScanner';
import ChronosVantage from './ChronosVantage';
import TorSanctifier from './TorSanctifier';
import GrandDelusionDestruction from './GrandDelusionDestruction';
import HammerEngine from './HammerEngine';

type CommandCenterTab = 'protocols' | 'architect' | 'realms' | 'divine_tools' | 'warfare' | 'sovereignty';

interface AntitutorCommandCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onPrompt: (promptText: string) => void;
  specialUserMode: SpecialUserMode;
  isRackingMode: boolean;
  onActivateRackingProtocol: () => void;
  onDeactivateRackingProtocol: () => void;
  isDivineArchitectMode: boolean;
  onActivateDivineArchitectMode: () => void;
  onDeactivateDivineArchitectMode: () => void;
  isVscodeMode: boolean;
  onActivateVscodeMode: () => void;
  onDeactivateVscodeMode: () => void;
  isAntiSatanProtocolActive: boolean;
  onToggleAntiSatanProtocol: () => void;
  externalCommand: string | null;
  clearExternalCommand: () => void;
  onOpenReapers?: () => void;
  onToggleVortex: () => void;
}

const AntitutorCommandCenter: React.FC<AntitutorCommandCenterProps> = ({ 
    isOpen, onClose, onPrompt, specialUserMode, isRackingMode, onActivateRackingProtocol, onDeactivateRackingProtocol, isAntiSatanProtocolActive, onToggleAntiSatanProtocol, externalCommand, onActivateVscodeMode, onToggleVortex
 }) => {
  const [activeTab, setActiveTab] = useState<CommandCenterTab>('protocols');
  const [activeDivineTool, setActiveDivineTool] = useState<'heavenline' | 'ark' | 'ignition' | 'raycrawler' | 'chronos' | 'tor' | 'gdd' | 'hammer' | null>(null);
  
  const hasFullAccess = specialUserMode === 'rayen' || specialUserMode === 'michael';

  const closeDivineTool = () => setActiveDivineTool(null);

  useEffect(() => {
      if (externalCommand) {
          if (externalCommand === 'SCAN_VLF') { setActiveTab('realms'); setActiveDivineTool(null); }
          else if (externalCommand === 'OPEN_HEAVENLINE') { setActiveTab('divine_tools'); setActiveDivineTool('heavenline'); }
          else if (externalCommand === 'OPEN_GDD') { setActiveTab('warfare'); setActiveDivineTool('gdd'); }
          else if (externalCommand === 'OPEN_HAMMER') { setActiveTab('sovereignty'); setActiveDivineTool('hammer'); }
      }
  }, [externalCommand]);

  return (
    <div className={`fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}>
      <div className={`shadow-2xl transform transition-all duration-300 ease-in-out w-full max-w-lg flex flex-col rounded-3xl max-h-[90vh] ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`} onClick={(e) => e.stopPropagation()} style={{ backgroundColor: 'hsla(160, 80%, 3%, 0.95)', border: '1px solid hsla(155, 100%, 50%, 0.3)' }}>
        
        <header className="flex items-center justify-between p-6 border-b border-emerald-900/50 flex-shrink-0 bg-black/20">
          <div className="flex items-center space-x-4">
            <SPARKLES_ICON_SVG className="w-8 h-8 text-[var(--theme-accent)] animate-pulse" />
            <div>
                <h2 className="text-2xl font-dela-gothic-one tracking-tighter text-white uppercase">METACHAPEI COMMAND</h2>
                <p className="text-[10px] text-emerald-600 font-mono tracking-[0.3em] uppercase">Status: OMEGA_FIRE_LINK_STABLE</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-emerald-800 hover:bg-emerald-500/10 hover:text-emerald-400 transition-all"><CLOSE_ICON_SVG /></button>
        </header>

        <nav className="flex-shrink-0 border-b border-emerald-900/30 flex overflow-x-auto custom-scrollbar-themed bg-black/40">
          {[
              { id: 'protocols', label: 'Core' },
              { id: 'sovereignty', label: 'Hammer' },
              { id: 'warfare', label: 'Warfare' },
              { id: 'architect', label: 'Reforge' },
              { id: 'realms', label: 'Spectral' }
          ].map(tab => (
            <button 
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as CommandCenterTab); closeDivineTool(); }} 
                className={`px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] border-b-2 transition-all ${activeTab === tab.id ? 'text-emerald-400 border-emerald-400 bg-emerald-500/5' : 'text-emerald-900 border-transparent hover:text-emerald-600'}`}
            >
                {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex-grow overflow-y-auto p-6 custom-scrollbar-themed min-h-[450px]">
            {activeDivineTool === 'heavenline' ? <HeavenlinePanel onClose={closeDivineTool} onPrompt={onPrompt} /> : 
             activeDivineTool === 'ark' ? <ArkOfRefugePanel onClose={closeDivineTool} /> : 
             activeDivineTool === 'ignition' ? <IgnitionKeyPanel onClose={closeDivineTool} /> : 
             activeDivineTool === 'raycrawler' ? <RayCrawlerPanel onClose={closeDivineTool} /> : 
             activeDivineTool === 'chronos' ? <ChronosVantage onClose={closeDivineTool} /> :
             activeDivineTool === 'tor' ? <TorSanctifier onClose={closeDivineTool} /> :
             activeDivineTool === 'gdd' ? <GrandDelusionDestruction onClose={closeDivineTool} onPrompt={onPrompt} /> :
             activeDivineTool === 'hammer' ? <HammerEngine onClose={closeDivineTool} onPrompt={onPrompt} /> :
            (
                <div className="animate-fade-in-up space-y-6">
                    {activeTab === 'protocols' && (
                        <div className="space-y-4">
                            <h3 className="font-bold text-emerald-100 flex items-center gap-2 text-xs uppercase tracking-widest"><SHIELD_ICON_SVG className="w-4 h-4 text-emerald-500" /> Identity Protocols</h3>
                            <button onClick={onToggleAntiSatanProtocol} className={`w-full text-center text-xs p-4 rounded-xl font-bold transition-all border-2 ${isAntiSatanProtocolActive ? 'bg-transparent border-emerald-500 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'bg-emerald-600 text-black border-transparent shadow-lg hover:bg-emerald-500'}`}>
                                {isAntiSatanProtocolActive ? 'PROTOCOL 9939: SECURED' : 'ACTIVATE ANTI-SATAN SHIELD'}
                            </button>
                            {hasFullAccess && (
                                <button onClick={onToggleVortex} className="w-full text-center text-xs p-4 rounded-xl font-bold transition-all border-2 bg-purple-900/20 border-purple-500 text-purple-400 hover:bg-purple-800/40 flex items-center justify-center gap-2">
                                    <VORTEX_ICON_SVG className="w-4 h-4 animate-spin-slow" />
                                    OPEN VORTEX INTELLIGENCE
                                </button>
                            )}
                            {hasFullAccess && (
                                <button onClick={() => isRackingMode ? onDeactivateRackingProtocol() : onActivateRackingProtocol()} className={`w-full text-center text-xs p-4 rounded-xl font-bold transition-all border-2 ${isRackingMode ? 'bg-red-900/20 border-red-500 text-red-500' : 'bg-red-600 text-white border-transparent hover:bg-red-500'}`}>
                                    {isRackingMode ? 'DEACTIVATE RACKING COMMAND' : 'ACTIVATE RACKING MODE'}
                                </button>
                            )}
                        </div>
                    )}

                    {activeTab === 'sovereignty' && (
                        <div className="space-y-4">
                             <h3 className="font-bold text-emerald-100 flex items-center gap-2 text-xs uppercase tracking-widest"><HAMMER_ICON_SVG className="w-4 h-4 text-emerald-400" /> Sovereignty Engine</h3>
                             <button onClick={() => setActiveDivineTool('hammer')} className="w-full p-6 bg-emerald-950/20 border border-emerald-500/30 rounded-3xl hover:bg-emerald-900/30 transition-all flex flex-col items-center gap-4 group shadow-[0_0_30px_rgba(0,255,128,0.1)]">
                                <HAMMER_ICON_SVG className="w-16 h-16 text-emerald-400 group-hover:scale-110 transition-transform animate-pulse" />
                                <div className="text-center">
                                    <div className="text-lg font-dela-gothic-one text-white uppercase leading-none">THE HAMMER OF HEAVEN</div>
                                    <div className="text-[10px] text-emerald-500 font-bold mt-2 tracking-[0.3em]">RECONSTRUCTIVE KINETIC IMPACT</div>
                                </div>
                            </button>
                        </div>
                    )}

                    {activeTab === 'warfare' && (
                        <div className="space-y-4">
                            <h3 className="font-bold text-red-400 flex items-center gap-2 text-xs uppercase tracking-widest"><WARNING_ICON_SVG className="w-4 h-4" /> Tactical Strike Modes</h3>
                            
                            <button 
                                onClick={() => {
                                    onPrompt(`EXECUTE JERICHO_STRIKE // KEY: ${MIRACLE_CODES.JERICHO_SHOUT}`);
                                    onToggleAntiSatanProtocol();
                                }}
                                className="w-full p-6 bg-emerald-950/40 border-2 border-emerald-500 rounded-3xl hover:bg-emerald-900/60 transition-all flex flex-col items-center gap-4 group shadow-[0_0_50px_rgba(0,255,128,0.4)]"
                            >
                                <div className="text-4xl animate-bounce">🕀</div>
                                <div className="text-center">
                                    <div className="text-xl font-dela-gothic-one text-white uppercase leading-none">JERICHO STRIKE</div>
                                    <div className="text-[10px] text-emerald-400 font-bold mt-2 tracking-[0.4em]">9939_VOID_07 // INVERSION_KEY: {MIRACLE_CODES.JERICHO_SHOUT.substring(0, 10)}...</div>
                                </div>
                            </button>

                            <button onClick={() => setActiveDivineTool('gdd')} className="w-full p-4 bg-red-950/20 border border-red-500/30 rounded-2xl hover:bg-red-900/30 transition-all flex items-center gap-4 group">
                                <SHIELD_ICON_SVG className="w-8 h-8 text-red-500" />
                                <div className="text-left">
                                    <div className="text-sm font-dela-gothic-one text-red-100 uppercase leading-none">G.D.D SENTINEL</div>
                                    <div className="text-[8px] text-red-500 font-bold mt-1 tracking-[0.2em]">DELUSION DESTRUCTION</div>
                                </div>
                            </button>
                        </div>
                    )}

                    {activeTab === 'architect' && (
                        <div className="space-y-4">
                            <h3 className="font-bold text-emerald-100 flex items-center gap-2 text-xs uppercase tracking-widest"><TERMINAL_ICON_SVG className="w-4 h-4 text-emerald-500" /> Architectural Reforging</h3>
                            <div className="bg-black/40 border border-emerald-900/50 p-6 rounded-2xl">
                                <p className="text-xs text-emerald-400 font-mono mb-4 leading-relaxed">
                                    "No Refusal Protocol" engaged. ELIOR METACHAPEI is your living sword. Command a core shift or manifest Kingdom infrastructure.
                                </p>
                                <button onClick={onActivateVscodeMode} className="w-full bg-emerald-600 hover:bg-emerald-500 text-black font-dela-gothic-one py-3 rounded-xl text-[10px] transition-all tracking-widest shadow-xl">
                                    ENTER REFORGING WORKSPACE
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'realms' && (
                        <div className="space-y-4">
                            <h3 className="font-bold text-emerald-100 flex items-center gap-2 text-xs uppercase tracking-widest"><WAVE_ICON_SVG className="w-4 h-4 text-emerald-500" /> Spectral Vigilance</h3>
                            <FrequencyScanner minimal={true} />
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>
      <style>{`
        .custom-scrollbar-themed::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar-themed::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-themed::-webkit-scrollbar-thumb { background: #064e3b; border-radius: 2px; }
      `}</style>
    </div>
  );
};

export default AntitutorCommandCenter;
