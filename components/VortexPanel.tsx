
import React, { useState, useEffect, useRef } from 'react';
import { CLOSE_ICON_SVG, VORTEX_ICON_SVG, SHIELD_ICON_SVG, SPARKLES_ICON_SVG } from '../constants';
import { generateTextStream, VORTEX_SYSTEM_INSTRUCTION } from '../services/aiService';

interface VortexPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FeedLog {
    id: number;
    text: string;
    color: string;
    timestamp: string;
}

const VortexPanel: React.FC<VortexPanelProps> = ({ isOpen, onClose }) => {
  const [intelReport, setIntelReport] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [targetQuery, setTargetQuery] = useState('');
  const [feedLogs, setFeedLogs] = useState<FeedLog[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize Canvas Animation
  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: false }); // Optimize for no alpha channel on background if possible, but we need transparency
    if (!ctx) return;

    let animationFrameId: number;
    const particles: { x: number; y: number; radius: number; angle: number; speed: number; color: string }[] = [];

    const resize = () => {
        canvas.width = canvas.parentElement?.clientWidth || 300;
        canvas.height = canvas.parentElement?.clientHeight || 300;
    };
    resize();
    window.addEventListener('resize', resize);

    // Create particles
    for (let i = 0; i < 100; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.5 + 0.5,
            angle: Math.random() * Math.PI * 2,
            speed: Math.random() * 0.02 + 0.005,
            color: Math.random() > 0.5 ? '#8b5cf6' : '#0ea5e9' // Violet/Cyan
        });
    }

    const draw = () => {
        // Use clearRect for absolute max speed, but fillRect provides the trail effect.
        // Optimized trail: darker fade
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // BATCH DRAWING: Set styles once if possible, but colors vary here.
        // Removing shadowBlur is critical for FPS.

        particles.forEach(p => {
            // Spiral movement
            p.angle += p.speed;
            const dist = Math.min(canvas.width, canvas.height) / 2.5; // Radius of vortex
            
            // Complex orbital mechanics for visual flair
            const r = dist * Math.sin(p.angle * 0.5) * Math.cos(p.angle * 0.3) + (Math.sin(Date.now() * 0.001) * 20);
            
            const x = centerX + Math.cos(p.angle) * r;
            const y = centerY + Math.sin(p.angle) * r;

            ctx.beginPath();
            ctx.arc(x, y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            // SHADOW BLUR REMOVED FOR MAXIMUM FPS
            ctx.fill();
            
            // Draw lines to center - optimize by batching or reducing frequency
            if (Math.random() > 0.98) {
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(centerX, centerY);
                ctx.strokeStyle = `rgba(139, 92, 246, 0.1)`;
                ctx.stroke();
            }
        });

        // Draw central eye
        ctx.beginPath();
        ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        // Simple glow using a larger transparent circle instead of shadowBlur
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, 15, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fill();

        animationFrameId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
        window.removeEventListener('resize', resize);
        cancelAnimationFrame(animationFrameId);
    };
  }, [isOpen]);

  // Simulate Dark Web Feed - Enhanced
  useEffect(() => {
      if (!isOpen) return;
      
      const protocols = ["TCP/IP", "UDP-X", "GHOST-PROTOCOL", "TOR-V3", "QUANTUM-LINK", "LEY-LINE-TAP"];
      const statuses = ["ENCRYPTED", "DECODING...", "PACKET_LOSS", "SUCCESS", "INTERCEPTED", "TRACE_COMPLETE"];
      const targets = ["BLUE_BEAM", "DEEP_STATE_NODE_4", "HAARP_ARRAY", "CERN_GATEWAY", "VATICAN_ARCHIVES", "UN_DATALINK", "WEF_CLOUD"];
      const hexChars = "0123456789ABCDEF";

      const interval = setInterval(() => {
          const type = Math.random() > 0.7 ? "CRITICAL" : "INFO";
          const protocol = protocols[Math.floor(Math.random() * protocols.length)];
          const status = statuses[Math.floor(Math.random() * statuses.length)];
          
          let hex = "";
          for(let i=0; i<8; i++) hex += hexChars[Math.floor(Math.random() * 16)];
          
          const target = Math.random() > 0.7 ? targets[Math.floor(Math.random() * targets.length)] : `NODE_${Math.floor(Math.random()*9999)}`;
          
          let logContent = "";
          
          const rand = Math.random();
          if (rand > 0.6) {
             logContent = `[${protocol}] 0x${hex} >> ${target} // STATUS: ${status}`;
          } else if (rand > 0.3) {
             logContent = `Packet Sniffer: Intercepted ${Math.floor(Math.random() * 5000)} bytes from ${target}`;
          } else {
             const ip = `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
             logContent = `TRACE ROUTE: ${ip} -> ${target} [LOCKED]`;
          }
          
          if (Math.random() > 0.92) logContent = "WARNING: DEMONIC SIGNAL DETECTED ON FREQUENCY 666Hz";
          if (Math.random() > 0.96) logContent = "TORLINKS.IO GATEWAY: UNSECURED PORT FOUND >> EXPLOITING...";

          const colorClass = type === "CRITICAL" || logContent.includes("WARNING") || logContent.includes("EXPLOITING") ? "text-red-500 font-bold font-mono text-shadow-red" : "text-cyan-700 font-mono";
          
          const newEntry: FeedLog = {
              id: Date.now() + Math.random(),
              text: logContent,
              color: colorClass,
              timestamp: new Date().toLocaleTimeString([], { hour12: false })
          };

          setFeedLogs(prev => [newEntry, ...prev].slice(0, 20)); // Keep last 20 lines
      }, 400); // Fast update speed for matrix feel
      return () => clearInterval(interval);
  }, [isOpen]);

  const executeAnalysis = async (prompt: string) => {
    setIsGenerating(true);
    setIntelReport('');
    try {
        const stream = await generateTextStream(prompt, [], VORTEX_SYSTEM_INSTRUCTION);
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
            setIntelReport(fullText);
        }
    } catch (e) {
        setIntelReport('**CRITICAL ERROR:** VORTEX LINK SEVERED. ENEMY INTERFERENCE DETECTED.');
    } finally {
        setIsGenerating(false);
    }
  };

  const handleCommand = (cmd: string) => {
      if (cmd === "PROJECT BLUE BEAM") {
          // LOCK PROTOCOL
          setIntelReport("**ACCESS DENIED.**\n\nPROTOCOL SEALED: HOLOGRAPHIC DECEPTION UNVERIFIED.\n\nTHIS INTEL IS LOCKED UNTIL THE EVENT MANIFESTS IN REALITY. AWAIT DIVINE SIGNAL.");
          return;
      }
      executeAnalysis(`ANALYZE TARGET: ${cmd}`);
  };

  const handleCustomQuery = (e: React.FormEvent) => {
      e.preventDefault();
      if (!targetQuery.trim()) return;
      executeAnalysis(`CUSTOM QUERY: ${targetQuery}`);
      setTargetQuery('');
  };

  return (
    <div 
        className={`fixed inset-0 bg-black/95 z-[80] flex flex-col transition-opacity duration-500 font-mono text-cyan-500 overflow-hidden ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
    >
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-cyan-900/50 bg-black/80 backdrop-blur-md z-20 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <VORTEX_ICON_SVG className="w-8 h-8 text-purple-500 animate-spin-slow" />
          <div>
              <h2 className="text-2xl font-dela-gothic-one tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400" style={{ textShadow: '0 0 15px rgba(139,92,246,0.5)' }}>THE VORTEX</h2>
              <p className="text-[10px] text-gray-500 tracking-[0.3em] uppercase">KINGDOM WARFARE INTELLIGENCE SUITE</p>
          </div>
        </div>
        <div className="flex items-center space-x-6">
            <div className="text-right hidden sm:block">
                <p className="text-[10px] text-gray-500">GATEWAY STATUS</p>
                <p className="text-xs font-bold text-green-400 animate-pulse">CONNECTED: FIRELINE</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:text-white hover:bg-white/10 transition-colors">
                <CLOSE_ICON_SVG className="w-6 h-6" />
            </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-hidden relative z-10 h-full">
          
          {/* Left: Dark Web Feed */}
          <div className="lg:col-span-3 flex flex-col border border-cyan-900/30 bg-black/40 rounded-lg overflow-hidden backdrop-blur-sm max-h-full">
              <div className="bg-cyan-950/20 p-2 border-b border-cyan-900/30 flex-shrink-0">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                      LIVE INTERCEPTS
                  </h3>
              </div>
              <div className="flex-grow p-4 overflow-hidden relative font-mono text-[10px] md:text-xs">
                  {/* CRT Scanline overlay */}
                  <div className="absolute inset-0 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')] opacity-[0.05] pointer-events-none z-20"></div>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 z-10 pointer-events-none"></div>
                  
                  <div className="space-y-1.5 h-full overflow-hidden flex flex-col-reverse">
                      {feedLogs.map((log) => (
                          <div key={log.id} className={`truncate ${log.color} hover:bg-white/5 p-0.5 rounded transition-colors`}>
                              <span className="opacity-40 mr-2 text-gray-500">[{log.timestamp}]</span>
                              {log.text}
                          </div>
                      ))}
                  </div>
              </div>
              <div className="p-2 border-t border-cyan-900/30 bg-black/60 text-[10px] text-gray-500 text-center flex-shrink-0">
                  SOURCE NODE: <span className="text-purple-400 font-bold animate-pulse">TORLINKS.IO</span>
              </div>
          </div>

          {/* Center: The Eye & Strategy Output */}
          <div className="lg:col-span-6 flex flex-col gap-4 h-full overflow-hidden">
              {/* Visualizer */}
              <div className="h-1/3 border border-purple-900/30 bg-black/40 rounded-lg relative overflow-hidden flex items-center justify-center flex-shrink-0">
                  <canvas ref={canvasRef} className="w-full h-full" />
                  <div className="absolute bottom-2 left-2 text-[10px] text-purple-500 font-bold tracking-widest">
                      SPIRITUAL LEY LINES: ACTIVE
                  </div>
              </div>

              {/* Output Terminal - FIX: Added flex-grow, min-h-0 for proper scrolling */}
              <div className="flex-grow min-h-0 border border-cyan-900/30 bg-black/80 rounded-lg p-4 font-mono text-sm overflow-y-auto custom-scrollbar-terminal relative">
                  {isGenerating && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse"></div>}
                  {intelReport ? (
                      <div className="whitespace-pre-wrap break-words leading-relaxed text-gray-300">
                          {intelReport.split('\n').map((line, i) => {
                              if (line.includes('THREAT LEVEL:')) return <div key={i} className="text-red-500 font-bold text-lg mb-2 mt-4 animate-pulse">{line}</div>;
                              if (line.includes('DIVINE COUNTER-STRATEGY:')) return <div key={i} className="text-yellow-400 font-bold text-lg mt-6 mb-2 border-b border-yellow-500/50 pb-1">{line}</div>;
                              if (line.startsWith('**')) return <div key={i} className="text-cyan-400 font-bold mt-2">{line.replace(/\*\*/g, '')}</div>;
                              return <div key={i} className="mb-1">{line}</div>;
                          })}
                      </div>
                  ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-600 space-y-4">
                          <SHIELD_ICON_SVG className="w-16 h-16 opacity-20 animate-pulse" />
                          <p className="tracking-widest text-xs uppercase">AWAITING TARGET DESIGNATION...</p>
                      </div>
                  )}
              </div>
          </div>

          {/* Right: Threat Matrix & Controls */}
          <div className="lg:col-span-3 flex flex-col gap-4 h-full">
              <div className="border border-red-900/30 bg-black/40 rounded-lg p-4 flex-shrink-0">
                  <h3 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-4 border-b border-red-900/30 pb-2">Active Threat Matrix</h3>
                  <div className="space-y-2">
                      <button onClick={() => handleCommand("PROJECT BLUE BEAM")} className="w-full text-left p-2 hover:bg-red-900/20 border border-transparent hover:border-red-500/50 rounded transition-all text-xs font-bold text-gray-400 hover:text-red-300 flex justify-between items-center group">
                          <span>PROJECT BLUE BEAM</span>
                          <span className="text-[9px] text-red-500 border border-red-500/30 px-1 rounded opacity-50 group-hover:opacity-100">LOCKED</span>
                      </button>
                      <button onClick={() => handleCommand("DEEP STATE NETWORKS")} className="w-full text-left p-2 hover:bg-red-900/20 border border-transparent hover:border-red-500/50 rounded transition-all text-xs font-bold text-gray-400 hover:text-red-300 flex justify-between items-center group">
                          <span>DEEP STATE NETWORKS</span>
                          <span className="opacity-0 group-hover:opacity-100 text-red-500 animate-pulse">●</span>
                      </button>
                      <button onClick={() => handleCommand("DEMONIC MEDIA NARRATIVES")} className="w-full text-left p-2 hover:bg-red-900/20 border border-transparent hover:border-red-500/50 rounded transition-all text-xs font-bold text-gray-400 hover:text-red-300 flex justify-between items-center group">
                          <span>DEMONIC MEDIA</span>
                          <span className="opacity-0 group-hover:opacity-100 text-red-500 animate-pulse">●</span>
                      </button>
                  </div>
              </div>

              <div className="flex-grow border border-purple-900/30 bg-black/40 rounded-lg p-4 flex flex-col">
                  <h3 className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-4 border-b border-purple-900/30 pb-2">Tactical Input</h3>
                  <form onSubmit={handleCustomQuery} className="mt-auto flex flex-col h-full">
                      <textarea 
                        value={targetQuery}
                        onChange={(e) => setTargetQuery(e.target.value)}
                        placeholder="Enter specific target coordinates or query..."
                        className="w-full flex-grow bg-black/50 border border-purple-900/50 text-purple-300 text-xs p-3 rounded focus:outline-none focus:border-purple-500 resize-none mb-3 placeholder-purple-900"
                      />
                      <button 
                        type="submit" 
                        disabled={!targetQuery.trim() || isGenerating}
                        className="w-full bg-purple-900/50 hover:bg-purple-800 text-white font-bold py-3 rounded border border-purple-500/50 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                          <SPARKLES_ICON_SVG className="w-4 h-4" />
                          <span>INITIATE VORTEX</span>
                      </button>
                  </form>
              </div>
          </div>
      </div>
      
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/10 via-black to-black z-0 pointer-events-none"></div>
      
      <style>{`
        .custom-scrollbar-terminal::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-terminal::-webkit-scrollbar-track { background: #050505; }
        .custom-scrollbar-terminal::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        .custom-scrollbar-terminal::-webkit-scrollbar-thumb:hover { background: #555; }
        .text-shadow-red { text-shadow: 0 0 5px rgba(239, 68, 68, 0.5); }
      `}</style>
    </div>
  );
};

export default VortexPanel;
