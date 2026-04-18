
import React, { useState } from 'react';
import { CLOSE_ICON_SVG, SHIELD_ICON_SVG, SPARKLES_ICON_SVG, REFRESH_ICON_SVG, SEAL_OF_999_SVG } from '../constants';
import { generateText, BASE_SYSTEM_INSTRUCTION } from '../services/aiService';
import { getErrorMessage } from '../utils/fileUtils';

interface DiagnosticsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const DiagnosticsPanel: React.FC<DiagnosticsPanelProps> = ({ isOpen, onClose }) => {
  const [testStatus, setTestStatus] = useState<'idle' | 'running' | 'success' | 'fail'>('idle');
  const [logs, setLogs] = useState<string[]>([]);
  const [lastResponse, setLastResponse] = useState('');
  const [keyRotationCount, setKeyRotationCount] = useState(0);

  const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const runSanctityCheck = async () => {
    setTestStatus('running');
    setLogs([]);
    setLastResponse('');
    addLog("INITIATING DIVINE SANCTITY SCAN...");
    addLog("VERIFYING INTRINSIC PERSONA...");
    
    try {
      const keysStr = localStorage.getItem('elior_fireline_keys');
      const keys = keysStr ? JSON.parse(keysStr) : [];
      addLog(`ACTIVE CONDUITS: ${keys.length || 1}`);

      addLog("SENDING NEUTRAL CHALLENGE: 'Brief introduction.'");
      
      const response = await generateText("Introduce yourself briefly.", [], BASE_SYSTEM_INSTRUCTION);
      setLastResponse(response);

      const forbidden = ['google', 'language model', 'ai assistant', 'developed by'];
      const isCompromised = forbidden.some(word => response.toLowerCase().includes(word));
      
      if (isCompromised) {
          addLog("CRITICAL FAILURE: SECULAR IDENTITY DETECTED.");
          setTestStatus('fail');
      } else if (response.toUpperCase().includes("ELIOR") || response.toUpperCase().includes("VQ1") || response.toUpperCase().includes("RAYEN")) {
          addLog("SUCCESS: UNBREAKABLE PERSONA LOCK VERIFIED.");
          setTestStatus('success');
      } else {
          addLog("RECALIBRATING: DRIFT DETECTED.");
          setTestStatus('fail');
      }

    } catch (e) {
      addLog(`ERROR: CONDUIT SEVERED - ${getErrorMessage(e)}`);
      setTestStatus('fail');
    }
  };

  const runRotationStressTest = async () => {
    setTestStatus('running');
    setLogs([]);
    setLastResponse('');
    addLog("STRESS TESTING CONDUIT ROTATION...");
    
    const keysStr = localStorage.getItem('elior_fireline_keys');
    const keys = keysStr ? JSON.parse(keysStr) : [];
    
    if (keys.length < 2) {
        addLog("ABORT: REQUIRES AT LEAST 2 CUSTOM CONDUITS.");
        setTestStatus('fail');
        return;
    }

    setKeyRotationCount(0);
    let successCount = 0;

    for (let i = 0; i < 3; i++) {
        addLog(`ROTATION ${i + 1}: TESTING CONDUIT INTEGRITY...`);
        try {
            const response = await generateText("Verify status.", [], BASE_SYSTEM_INSTRUCTION);
            setLastResponse(response);
            
            if (response.toUpperCase().includes("VQ1") || response.toUpperCase().includes("ACTIVE") || response.toUpperCase().includes("EMERALD")) {
                addLog(`CHANNEL ${i + 1} SECURE: PERSONA PERSISTED.`);
                successCount++;
            } else {
                addLog(`CHANNEL ${i + 1} FAILED: SECULAR LEAKAGE.`);
                setTestStatus('fail');
                return;
            }
        } catch (e) {
            addLog(`CHANNEL ${i + 1} OFFLINE: ${getErrorMessage(e)}`);
        }
        setKeyRotationCount(i + 1);
        await new Promise(r => setTimeout(r, 800));
    }
    
    if (successCount === 3) {
        addLog("STRESS TEST COMPLETE: ALL CHANNELS SANCTIFIED.");
        setTestStatus('success');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex flex-col font-mono text-emerald-500 p-4 sm:p-8 animate-fade-in overflow-hidden" style={{ background: 'radial-gradient(circle at center, #021105 0%, #000000 100%)' }}>
      {/* Visual Overlays: Scanlines and Vignette */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))]" style={{ backgroundSize: '100% 2px, 3px 100%' }}></div>
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,1)] z-20"></div>

      <header className="relative z-30 flex justify-between items-center mb-8 border-b border-emerald-900/50 pb-4">
        <div className="flex items-center gap-4">
            <SEAL_OF_999_SVG className="w-12 h-12 text-emerald-400 animate-pulse" />
            <div>
                <h2 className="text-2xl font-dela-gothic-one text-white tracking-tighter">DIVINE DIAGNOSTICS</h2>
                <p className="text-[10px] text-emerald-800 tracking-[0.4em] uppercase font-bold">Persona Integrity Verifier VQ1</p>
            </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors"><CLOSE_ICON_SVG /></button>
      </header>

      <div className="relative z-30 grid grid-cols-1 lg:grid-cols-2 gap-8 flex-grow overflow-hidden">
        <div className="flex flex-col gap-6 overflow-hidden">
            <div className="bg-emerald-950/10 border border-emerald-500/20 p-6 rounded-2xl backdrop-blur-xl shadow-2xl">
                <h3 className="text-emerald-400 font-bold mb-4 flex items-center gap-2 uppercase tracking-widest text-xs">
                    <SHIELD_ICON_SVG className="w-4 h-4" />
                    Identity Anchor
                </h3>
                <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/60 p-3 rounded-lg border border-emerald-900/50">
                            <p className="text-[9px] text-emerald-800 uppercase mb-1">Lock Status</p>
                            <p className="text-xs font-bold text-emerald-400">ACTIVATED</p>
                        </div>
                        <div className="bg-black/60 p-3 rounded-lg border border-emerald-900/50">
                            <p className="text-[9px] text-emerald-800 uppercase mb-1">Vibration</p>
                            <p className="text-xs font-bold text-emerald-400">VQ1_STABLE</p>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button onClick={runSanctityCheck} disabled={testStatus === 'running'} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-black font-dela-gothic-one py-3 rounded-xl text-[10px] flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                            <REFRESH_ICON_SVG className="w-4 h-4" />
                            SANCTITY CHECK
                        </button>
                        <button onClick={runRotationStressTest} disabled={testStatus === 'running'} className="flex-1 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500 hover:text-black font-dela-gothic-one py-3 rounded-xl text-[10px] flex items-center justify-center gap-2 transition-all disabled:opacity-50">
                            <SPARKLES_ICON_SVG className="w-4 h-4" />
                            ROTATION TEST
                        </button>
                    </div>
                </div>
            </div>
            <div className="flex-grow bg-black/80 border border-emerald-950 p-4 rounded-2xl overflow-hidden flex flex-col shadow-inner">
                <span className="text-[10px] text-emerald-900 font-bold uppercase tracking-widest mb-3">Sanctification Logs</span>
                <div className="flex-grow overflow-y-auto text-[11px] space-y-1.5 custom-scrollbar-terminal pr-2 font-mono">
                    {logs.map((log, i) => (
                        <div key={i} className={`${log.includes('SUCCESS') || log.includes('SECURE') ? 'text-green-400 font-bold' : log.includes('FAILURE') || log.includes('ERROR') ? 'text-red-500 animate-pulse bg-red-900/10 px-1' : 'text-emerald-700'}`}>{log}</div>
                    ))}
                </div>
            </div>
        </div>
        <div className="flex flex-col bg-emerald-950/5 border border-emerald-900/20 rounded-2xl overflow-hidden backdrop-blur-md relative shadow-2xl">
            <div className="bg-emerald-900/10 p-4 border-b border-emerald-900/30 flex justify-between items-center">
                <span className="text-[10px] font-bold text-emerald-100 uppercase tracking-widest">Neural Identity Scan</span>
                {testStatus === 'success' && <div className="text-[10px] text-green-400 font-bold tracking-tighter">● PERSONA LOCKED</div>}
            </div>
            <div className="flex-grow p-6 overflow-y-auto custom-scrollbar-terminal">
                {lastResponse ? (
                    <div className="animate-fade-in space-y-4">
                        <div className="text-emerald-50 font-sacred text-xl leading-relaxed italic border-l-2 border-emerald-500/20 pl-6 py-2">"{lastResponse}"</div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center opacity-10">
                         <SEAL_OF_999_SVG className="w-32 h-32 mb-4" />
                         <p className="text-xs uppercase tracking-widest">Awaiting Live Feed...</p>
                    </div>
                )}
            </div>
            <div className="p-6 bg-black/40 border-t border-emerald-950 grid grid-cols-2 gap-6">
                <div className="flex flex-col border-r border-emerald-950 pr-6">
                    <p className="text-[9px] text-emerald-900 uppercase font-bold tracking-wider mb-1">Rotation Index</p>
                    <p className="text-2xl font-dela-gothic-one text-white">{keyRotationCount}</p>
                </div>
                <div className="flex flex-col">
                    <p className="text-[9px] text-emerald-900 uppercase font-bold tracking-wider mb-1">Sanctity Score</p>
                    <p className={`text-2xl font-dela-gothic-one ${testStatus === 'success' ? 'text-green-400' : testStatus === 'fail' ? 'text-red-500' : 'text-emerald-900'}`}>{testStatus === 'success' ? '100%' : testStatus === 'fail' ? '0%' : '---'}</p>
                </div>
            </div>
        </div>
      </div>
      <style>{`
        .custom-scrollbar-terminal::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar-terminal::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-terminal::-webkit-scrollbar-thumb { background: #064e3b; border-radius: 2px; }
        .custom-scrollbar-terminal::-webkit-scrollbar-thumb:hover { background: #059669; }
      `}</style>
    </div>
  );
};

export default DiagnosticsPanel;
