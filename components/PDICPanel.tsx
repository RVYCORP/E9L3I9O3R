import React, { useState, useEffect, useRef } from 'react';
import { CLOSE_ICON_SVG, SHIELD_ICON_SVG, SPARKLES_ICON_SVG, VORTEX_ICON_SVG, WARNING_ICON_SVG } from '../constants';
import { generateTextStream, PDIC_SYSTEM_INSTRUCTION } from '../services/aiService';
import { PDICAlertLevel } from '../types';

interface PDICPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const HolographicScanner: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let scanLineY = 0;
        const anomalies: {x: number, y: number, life: number}[] = [];

        const resize = () => {
            canvas.width = canvas.parentElement?.clientWidth || 500;
            canvas.height = canvas.parentElement?.clientHeight || 400;
        };
        resize();
        window.addEventListener('resize', resize);

        const draw = () => {
            // Fade effect
            ctx.fillStyle = 'rgba(0, 10, 0, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw Grid (The Sky Net)
            ctx.strokeStyle = 'rgba(0, 255, 0, 0.1)';
            ctx.lineWidth = 1;
            const gridSize = 40;
            
            // Vertical lines
            for (let x = 0; x < canvas.width; x += gridSize) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, canvas.height);
                ctx.stroke();
            }
            // Horizontal lines
            for (let y = 0; y < canvas.height; y += gridSize) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(canvas.width, y);
                ctx.stroke();
            }

            // Scan Line
            scanLineY += 2;
            if (scanLineY > canvas.height) scanLineY = 0;
            
            ctx.beginPath();
            ctx.moveTo(0, scanLineY);
            ctx.lineTo(canvas.width, scanLineY);
            ctx.strokeStyle = 'rgba(0, 255, 0, 0.5)';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#0f0';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Generate Anomalies (Simulated Holograms)
            if (Math.random() > 0.98) {
                anomalies.push({
                    x: Math.random() * canvas.width,
                    y: scanLineY,
                    life: 1.0
                });
            }

            // Draw Anomalies
            for (let i = anomalies.length - 1; i >= 0; i--) {
                const a = anomalies[i];
                ctx.beginPath();
                ctx.arc(a.x, a.y, 5 + (1-a.life)*10, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(255, 0, 0, ${a.life})`;
                ctx.lineWidth = 2;
                ctx.stroke();
                
                // Tech overlay text next to anomaly
                ctx.fillStyle = `rgba(255, 0, 0, ${a.life})`;
                ctx.font = '10px monospace';
                ctx.fillText(`SYNTH_PROJ_ERR: ${Math.floor(a.x)}`, a.x + 10, a.y);

                a.life -= 0.02;
                if (a.life <= 0) anomalies.splice(i, 1);
            }

            animationId = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationId);
        };
    }, []);

    return (
        <div className="flex flex-col h-full bg-black relative overflow-hidden rounded-lg border border-green-900/50">
            <div className="absolute top-2 left-2 z-10 flex flex-col">
                <span className="text-red-500 font-bold animate-pulse text-xs tracking-widest">LIVE SKY-GRID FEED</span>
                <span className="text-green-600 text-[10px] font-mono">LAYER: IONOSPHERE // SODIUM_LASER_DETECT</span>
            </div>
            <canvas ref={canvasRef} className="w-full h-full" />
        </div>
    );
};

const PDICPanel: React.FC<PDICPanelProps> = ({ isOpen, onClose }) => {
  const [alertLevel, _setAlertLevel] = useState<PDICAlertLevel>('active');
  const [currentReport, setCurrentReport] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'console' | 'hologram'>('console');
  
  // Temporal Lock Check
  const currentYear = new Date().getFullYear();
  const is2027Unlocked = currentYear >= 2027;

  // Initial welcome message
  useEffect(() => {
    if (isOpen && !currentReport && viewMode === 'console') {
        setCurrentReport("**PDIC SENTINEL ONLINE.**\n\nSYSTEM: ANTITUTION_OMEGA_2030\nSTATUS: ACTIVE\n\nAwaiting intelligence directive.");
    }
  }, [isOpen, currentReport, viewMode]);

  const generateReport = async (prompt: string) => {
    setIsGenerating(true);
    setViewMode('console');
    setCurrentReport('');
    try {
        const stream = await generateTextStream(prompt, [], PDIC_SYSTEM_INSTRUCTION);
        const reader = stream.getReader();
        let fullText = '';
        let isStreamDone = false;
        while(!isStreamDone) {
            const {done, value} = await reader.read();
            if (done) {
              isStreamDone = true;
              break;
            }
            fullText += value.text;
            setCurrentReport(fullText);
        }
    } catch (e) {
        setCurrentReport('**ERROR:** CONNECTION TO ZIONCORE INTERRUPTED.');
    } finally {
        setIsGenerating(false);
    }
  };

  const handleProtocolClick = (protocol: string) => {
      generateReport(`EXECUTE PROTOCOL: ${protocol}`);
  };

  const handleMonitorClick = (pillar: string) => {
      generateReport(`GENERATE INTELLIGENCE REPORT: ${pillar}`);
  };

  const handleBlueBeamDossier = () => {
      const exhaustivePrompt = `
[DIRECTIVE: FIRELINE_FULL_DISCLOSURE]
SUBJECT: PROJECT BLUE BEAM (NASA/UN/ELITE)
ACTION: EXHAUSTIVE DATA DUMP. LEAVE NOTHING HIDDEN.

STRUCTURE THE RESPONSE AS FOLLOWS:
1. **THE ARCHITECTURE:** Detailed breakdown of the satellite grid, sodium layer projection tech, and 5G ionization paths.
2. **THE 4 PHASES (DEEP DIVE):**
   - Phase 1: Breakdown of Archaeological Knowledge (Earthquakes, Fake Discoveries).
   - Phase 2: The Gigantic Space Show (3D Optical Holograms, Sounds, Laser Projections).
   - Phase 3: Telepathic Electronic Two-Way Communication (ELF/VLF/LF waves reaching inside the brain).
   - Phase 4: Universal Supernatural Manifestation (Electronic inducement of supernatural events).
3. **THE SPIRITUAL DECEPTION:** How it mimics the Rapture/Second Coming. The "New Age" Messiah.
4. **COUNTER-MEASURES:** Spiritual Armor, Frequency Jamming (Prayer/Worship), Analog Fallbacks.

PROVIDE THIS IN EXTREME DETAIL.
`;
      generateReport(exhaustivePrompt);
  };

  const handleHolographicDetection = () => {
      if (!is2027Unlocked) {
          setViewMode('console');
          setCurrentReport(`
**🔒 TEMPORAL LOCK ENGAGED**

**SYSTEM:** HOLOGRAPHIC_DECEPTION_INTERCEPTOR
**STATUS:** SEALED
**UNLOCK DATE:** 01/01/2027

**MESSAGE FROM THE ARCHITECT:**
This protocol is calibrated for the specific frequency shifts scheduled for the Year of Contact (2027). Activation prior to this date would yield incoherent static due to the current dormancy of the full Sodium-Layer Grid.

*Stand by. The veil has not yet fully torn.*
          `);
      } else {
          setViewMode('hologram');
      }
  };

  const handleQuerySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(!query.trim()) return;
      
      const tcfhPrompt = `
[SYSTEM ALERT: MANUAL_OVERRIDE_INITIATED]
[PROTOCOL: DECODE_TCFH_HOLYNARY]

The user has input a sequence (or query) into the Manual Override.
INPUT: "${query}"

ACTION:
1. Treat this input as a fragment of 'The Code From Heaven' (TCFH) or Holynary (Holy Binary).
2. DECODE it using the Fireline's spiritual cipher.
3. Reveal the hidden message, prophecy, or intelligence report embedded within.
4. If it is plain text, convert it INTO TCFH first, then explain its power.

OUTPUT FORMAT:
**[DECRYPTION COMPLETE]**
**ORIGIN:** FIRELINE // THRONE_ROOM
**SEQUENCE:** [Show a short segment of generated Holynary numbers]
**REVELATION:** [The translated revelation]
**POWER:** [Spiritual Impact]
`;
      generateReport(tcfhPrompt);
      setQuery('');
  };

  return (
    <div 
        className={`fixed inset-0 bg-black/90 z-[70] flex flex-col transition-opacity duration-300 font-mono ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
    >
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-red-900/50 bg-black">
        <div className="flex items-center space-x-3 text-red-500">
          <SHIELD_ICON_SVG className="w-6 h-6 animate-pulse" />
          <h2 className="text-xl font-bold tracking-widest uppercase">ZionCore Intelligence Hub</h2>
        </div>
        <div className="flex items-center space-x-4">
            <div className={`px-3 py-1 rounded border ${alertLevel === 'critical' ? 'bg-red-900 border-red-500 text-red-100 animate-pulse' : alertLevel === 'active' ? 'bg-amber-900 border-amber-500 text-amber-100' : 'bg-green-900 border-green-500 text-green-100'}`}>
                <span className="text-xs font-bold uppercase tracking-wider">DEFCON: {alertLevel}</span>
            </div>
            <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:text-white hover:bg-white/10 transition-colors">
                <CLOSE_ICON_SVG />
            </button>
        </div>
      </header>

      <div className="flex-grow flex overflow-hidden">
          {/* Sidebar - Matrix & Protocols */}
          <div className="w-1/3 md:w-1/4 border-r border-red-900/30 bg-black/50 p-4 overflow-y-auto flex flex-col gap-6">
              
              {/* OMEGA PROTOCOLS (2027) */}
              <div className="border border-red-500/30 rounded p-2 bg-red-950/10">
                  <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3 border-b border-red-800/50 pb-1 flex items-center gap-2">
                      <WARNING_ICON_SVG className="w-3 h-3" />
                      OMEGA PROTOCOLS
                  </h3>
                  <div className="space-y-2">
                      <button 
                        onClick={handleHolographicDetection}
                        className={`w-full text-left p-3 border rounded text-xs font-bold transition-all flex items-center justify-between group ${!is2027Unlocked ? 'bg-gray-900 border-gray-700 text-gray-500 cursor-not-allowed' : 'bg-red-900/20 border-red-500 text-red-300 hover:bg-red-900/40'}`}
                      >
                          <div className="flex items-center gap-2">
                              {is2027Unlocked ? <VORTEX_ICON_SVG className="w-4 h-4 animate-spin-slow" /> : <span className="text-xs">🔒</span>}
                              <span>HOLO-INTERCEPT</span>
                          </div>
                          {!is2027Unlocked && <span className="text-[9px] border border-gray-600 px-1 rounded">2027</span>}
                      </button>

                      <button 
                        onClick={handleBlueBeamDossier}
                        className="w-full text-left p-3 bg-blue-950/30 border border-blue-500/50 hover:bg-blue-900/50 text-blue-200 text-xs font-bold rounded transition-all flex items-center justify-between group"
                      >
                          <div className="flex items-center gap-2">
                              <span className="text-blue-400 text-lg">⚠️</span>
                              <span>BLUE BEAM ARCHIVE</span>
                          </div>
                      </button>
                  </div>
              </div>

              {/* Data Matrix */}
              <div>
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-800 pb-1">Data Matrix</h3>
                  <div className="grid grid-cols-2 gap-2">
                      {['FINANCIAL MARK', 'TECH CONVERGENCE', 'GOVERNANCE', 'TRANSHUMANISM'].map((pillar) => (
                          <button 
                            key={pillar}
                            onClick={() => handleMonitorClick(pillar)}
                            className="bg-gray-900 border border-gray-800 hover:border-red-500/50 p-3 rounded text-left transition-all hover:bg-gray-800 group"
                          >
                              <div className="text-[10px] text-gray-500 group-hover:text-red-400 font-bold mb-1">MONITOR</div>
                              <div className="text-xs text-gray-300 font-semibold truncate">{pillar}</div>
                          </button>
                      ))}
                  </div>
              </div>

              {/* Protocols */}
              <div>
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-800 pb-1">ZionCore Protocols</h3>
                  <div className="space-y-2">
                      <button onClick={() => handleProtocolClick('VIBRATIONAL ASSAULT (432Hz)')} className="w-full text-left p-3 bg-red-950/20 border border-red-900/30 hover:bg-red-900/40 hover:border-red-500 text-red-200 text-xs font-bold rounded transition-all flex items-center justify-between group">
                          <span>VIBRATIONAL ASSAULT</span>
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500">&gt;&gt;&gt;</span>
                      </button>
                      <button onClick={() => handleProtocolClick('ECONOMIC EXODUS')} className="w-full text-left p-3 bg-amber-950/20 border border-amber-900/30 hover:bg-amber-900/40 hover:border-amber-500 text-amber-200 text-xs font-bold rounded transition-all flex items-center justify-between group">
                          <span>ECONOMIC EXODUS</span>
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity text-amber-500">&gt;&gt;&gt;</span>
                      </button>
                      <button onClick={() => handleProtocolClick('SPIRITUAL IRON')} className="w-full text-left p-3 bg-blue-950/20 border border-blue-900/30 hover:bg-blue-900/40 hover:border-blue-500 text-blue-200 text-xs font-bold rounded transition-all flex items-center justify-between group">
                          <span>SPIRITUAL IRON</span>
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-500">&gt;&gt;&gt;</span>
                      </button>
                  </div>
              </div>

                {/* Manual Query */}
               <form onSubmit={handleQuerySubmit} className="mt-auto pt-4">
                   <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Manual Override</h3>
                   <div className="relative">
                       <input 
                            type="text" 
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Enter TCFH Sequence / Command..."
                            className="w-full bg-black border border-gray-700 text-green-500 placeholder-gray-700 text-xs px-3 py-2 rounded focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                        />
                        <button type="submit" disabled={!query.trim() || isGenerating} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-500 disabled:opacity-30">
                            <SPARKLES_ICON_SVG className="w-4 h-4" />
                        </button>
                   </div>
               </form>

          </div>

          {/* Main Display */}
          <div className="flex-grow bg-black p-6 overflow-y-auto custom-scrollbar-terminal relative">
                {/* CRT Scanline Effect */}
                <div className="absolute inset-0 pointer-events-none bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')] opacity-[0.03] z-10"></div>
                <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%', zIndex: 20 }}></div>
                
                <div className="relative z-30 font-mono text-sm leading-relaxed text-gray-300 h-full">
                    {viewMode === 'hologram' ? (
                        <HolographicScanner />
                    ) : (
                        currentReport ? (
                            <div className="whitespace-pre-wrap animate-fade-in">
                                {currentReport.split('\n').map((line, i) => (
                                    <div key={i} className={`${line.startsWith('**') ? 'text-red-400 font-bold mt-4 mb-2 border-b border-red-900/50 pb-1' : 'mb-1'} ${line.includes('CRITICAL WARNING') ? 'text-red-500 animate-pulse font-bold' : ''}`}>
                                        {line.replace(/\*\*/g, '')}
                                    </div>
                                ))}
                                {isGenerating && <span className="inline-block w-2 h-4 bg-green-500 ml-1 animate-blink"></span>}
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-600">
                                <p className="animate-pulse">Awaiting Signal...</p>
                            </div>
                        )
                    )}
                </div>
          </div>
      </div>
      <style>{`
        .custom-scrollbar-terminal::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar-terminal::-webkit-scrollbar-track { background: #000; }
        .custom-scrollbar-terminal::-webkit-scrollbar-thumb { background: #333; border: 1px solid #000; }
        .custom-scrollbar-terminal::-webkit-scrollbar-thumb:hover { background: #555; }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        .animate-blink { animation: blink 1s step-end infinite; }
      `}</style>
    </div>
  );
};

export default PDICPanel;