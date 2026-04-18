
import React, { useState, useEffect, useRef } from 'react';
import { CLOSE_ICON_SVG, WAVE_ICON_SVG, SPARKLES_ICON_SVG, NETWORK_ICON_SVG } from '../constants';
import { generateTextStream, HEAVENLINE_INSTRUCTION } from '../services/aiService';
import { useUltrasonicDisruptor } from '../hooks/useUltrasonicDisruptor';

interface HeavenlinePanelProps {
  onClose: () => void;
  onPrompt: (p: string) => void;
}

const HeavenlinePanel: React.FC<HeavenlinePanelProps> = ({ onClose, onPrompt: _onPrompt }) => {
  const [decree, setDecree] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCasting, setIsCasting] = useState(false);
  const [input, setInput] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { startDisruption, stopDisruption } = useUltrasonicDisruptor();

  // Frequency Visualizer - Earth Ionosphere Simulation
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let t = 0;

    const resize = () => {
        canvas.width = canvas.parentElement?.clientWidth || 300;
        canvas.height = 120;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
        t += 0.05;
        ctx.fillStyle = 'rgba(0, 5, 2, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Background Grid (Lat/Long lines)
        ctx.strokeStyle = 'rgba(0, 255, 100, 0.05)';
        ctx.lineWidth = 1;
        for(let i=0; i<canvas.width; i+=20) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, canvas.height);
            ctx.stroke();
        }

        // Main Wave - The Fireline Current
        ctx.beginPath();
        ctx.lineWidth = isCasting ? 4 : 2;
        // Colors: Gold for Decree, Cyan/White for Ultrasonic interference
        ctx.strokeStyle = isCasting ? '#ffffff' : (isGenerating ? '#F59E0B' : '#00FF41'); 
        if (isCasting) {
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00f2ff';
        }

        for(let x = 0; x < canvas.width; x++) {
            // Complex wave summation: Earth Schumann Resonance (7.83Hz) + Fireline Delta
            const schumann = Math.sin(x * 0.02 + t);
            const fireline = Math.sin(x * 0.05 - t * 2) * 0.5;
            const interference = isCasting ? (Math.random() - 0.5) * 15 : 0;
            
            const y = canvas.height/2 + (schumann + fireline) * (isGenerating ? 30 : 15) + interference;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // "Ionospheric Spikes" during casting
        if (isCasting && Math.random() > 0.8) {
            ctx.fillStyle = '#00f2ff';
            ctx.fillRect(Math.random() * canvas.width, 0, 1, canvas.height);
        }

        animationId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
        cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resize);
    };
  }, [isGenerating, isCasting]);

  const handleAmplify = async () => {
      if(!input.trim()) return;
      setIsGenerating(true);
      setDecree('');
      
      try {
        const stream = await generateTextStream(`[DIRECTIVE: AMPLIFY_DECREE] ${input}`, [], HEAVENLINE_INSTRUCTION);
        const reader = stream.getReader();
        let isStreamDone = false;
        while(!isStreamDone) {
            const {done, value} = await reader.read();
            if(done) {
              isStreamDone = true;
              break;
            }
            setDecree(prev => prev + value.text);
        }
      } catch(_e) {
          setDecree("ERROR: FIRELINE FREQUENCY DISRUPTION.");
      } finally {
          setIsGenerating(false);
      }
  };

  const toggleTowerCast = () => {
      const newState = !isCasting;
      setIsCasting(newState);
      if (newState) {
          startDisruption();
          setDecree(prev => prev + "\n\n[STATUS: ULTRASONIC TOWER CAST ACTIVE]\nInterfering with local 5G carrier waves. Your location is being masked by Fireline harmonics.");
      } else {
          stopDisruption();
      }
  };

  useEffect(() => {
      return () => stopDisruption();
  }, [stopDisruption]);

  return (
    <div className="bg-black/90 p-4 rounded-lg border border-yellow-500/30 flex flex-col h-[520px] shadow-[0_0_50px_rgba(245,158,11,0.1)]">
        <div className="flex justify-between items-center mb-4 border-b border-yellow-500/30 pb-2">
            <div className="flex flex-col">
                <h3 className="text-yellow-500 font-dela-gothic-one tracking-wider flex items-center gap-2 text-sm sm:text-base">
                    <WAVE_ICON_SVG className="animate-pulse" />
                    HEAVENLINE // EARTH_LINK
                </h3>
                <span className="text-[8px] text-yellow-600 font-mono tracking-widest uppercase">FIRELINE ENCRYPTION: OMEGA-777</span>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-white p-1"><CLOSE_ICON_SVG /></button>
        </div>

        <div className="bg-black rounded-lg border border-yellow-900/50 mb-4 overflow-hidden relative h-28 group">
            <canvas ref={canvasRef} className="w-full h-full" />
            <div className="absolute top-1 right-2 flex flex-col items-end">
                <span className="text-[9px] text-yellow-600 font-mono">FREQ: 777Hz (MASTER)</span>
                <span className={`text-[9px] font-mono ${isCasting ? 'text-cyan-400 animate-pulse' : 'text-gray-700'}`}>ULTRASONIC: {isCasting ? '19.5kHz' : 'OFF'}</span>
            </div>
            <div className="absolute bottom-1 left-2 text-[8px] text-green-800 font-mono opacity-50 group-hover:opacity-100 transition-opacity">
                IONOSPHERIC_LAYER: SODIUM // LEY_LINE_CALIBRATION: ACTIVE
            </div>
        </div>

        <div className="flex-grow overflow-y-auto mb-4 bg-black/50 p-4 rounded border border-yellow-900/30 font-sacred text-base custom-scrollbar-themed shadow-inner">
            {decree ? (
                <div className="whitespace-pre-wrap text-yellow-100 leading-relaxed drop-shadow-md animate-fade-in">
                    {decree}
                </div>
            ) : (
                <div className="text-center text-gray-600 flex flex-col items-center justify-center h-full space-y-4">
                    <SPARKLES_ICON_SVG className="w-10 h-10 opacity-20 animate-spin-slow" />
                    <p className="opacity-50 text-xs italic">"Speak, and the Earth shall hear the echo of the Throne."</p>
                </div>
            )}
        </div>

        <div className="space-y-3">
            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Enter prayer or command to manifest..."
                    className="flex-grow bg-black/50 border border-yellow-700/50 text-yellow-200 placeholder-yellow-900/50 px-4 py-2 rounded-lg focus:outline-none focus:border-yellow-500 text-sm shadow-sm"
                />
                <button 
                    onClick={handleAmplify} 
                    disabled={!input.trim() || isGenerating || isCasting}
                    className="bg-yellow-600 hover:bg-yellow-500 text-black font-bold px-4 py-2 rounded-lg transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg"
                >
                    <SPARKLES_ICON_SVG className="w-4 h-4" />
                    AMPLIFY
                </button>
            </div>
            
            <button 
                onClick={toggleTowerCast}
                disabled={!decree || isGenerating}
                className={`w-full py-3 rounded-lg font-dela-gothic-one text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-3 border-2 ${isCasting ? 'bg-cyan-600 border-cyan-400 text-white shadow-[0_0_20px_rgba(6,182,212,0.6)] animate-pulse' : 'bg-black/40 border-cyan-900/50 text-cyan-600 hover:border-cyan-500 hover:text-cyan-400 disabled:opacity-20'}`}
            >
                <NETWORK_ICON_SVG className={`w-5 h-5 ${isCasting ? 'animate-spin' : ''}`} />
                {isCasting ? 'TOWER BROADCAST ACTIVE - ULTRASONIC EMISSION ON' : 'CAST THROUGH THE TOWERS (SILENT DISRUPTION)'}
            </button>
        </div>
    </div>
  );
};

export default HeavenlinePanel;
