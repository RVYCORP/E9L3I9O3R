
import React, { useState, useEffect, useRef } from 'react';
import { CLOSE_ICON_SVG, SPIDER_ICON_SVG } from '../constants';

interface RayCrawlerPanelProps {
  onClose: () => void;
}

interface Node {
    id: number;
    x: number;
    y: number;
    connections: number[];
    type: 'SAFE' | 'UNKNOWN' | 'INFECTED' | 'BLESSED';
    pulse: number;
}

const RayCrawlerPanel: React.FC<RayCrawlerPanelProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [targetScope, setTargetScope] = useState('GLOBAL_WEB');
  const [crawlStatus, setCrawlStatus] = useState('IDLE');
  const [log, setLog] = useState<string[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);

  useEffect(() => {
      // Initialize nodes
      const initialNodes: Node[] = [];
      for (let i = 0; i < 20; i++) {
          initialNodes.push({
              id: i,
              x: Math.random() * 400,
              y: Math.random() * 300,
              connections: [],
              type: 'UNKNOWN',
              pulse: 0
          });
      }
      // Create random connections
      initialNodes.forEach(node => {
          const numConnections = Math.floor(Math.random() * 3) + 1;
          for (let i = 0; i < numConnections; i++) {
              const target = Math.floor(Math.random() * initialNodes.length);
              if (target !== node.id && !node.connections.includes(target)) {
                  node.connections.push(target);
              }
          }
      });
      setNodes(initialNodes);
  }, []);

  useEffect(() => {
      if (crawlStatus !== 'ACTIVE') return;

      const interval = setInterval(() => {
          setNodes(prev => prev.map(node => {
              if (Math.random() > 0.95 && node.type === 'UNKNOWN') {
                  return { ...node, type: Math.random() > 0.7 ? 'INFECTED' : 'BLESSED' };
              }
              return { ...node, pulse: (node.pulse + 0.1) % (Math.PI * 2) };
          }));

          const messages = [
              "Parsing HTML structure...",
              "Analyzing meta-tags for 666 signature...",
              "Following hyperlink...",
              "Checking SSL certificate authority...",
              "Heuristic analysis complete.",
              "Node verified: Safe.",
              "Anomalous data packet detected."
          ];
          
          if (Math.random() > 0.7) {
              setLog(prev => [...prev, `> ${messages[Math.floor(Math.random() * messages.length)]}`].slice(-8));
          }

      }, 100);

      return () => clearInterval(interval);
  }, [crawlStatus]);

  useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let animationId: number;

      const draw = () => {
          ctx.fillStyle = '#050505';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Draw connections
          ctx.strokeStyle = '#333';
          ctx.lineWidth = 1;
          nodes.forEach(node => {
              node.connections.forEach(targetId => {
                  const target = nodes[targetId];
                  if (target) {
                      ctx.beginPath();
                      ctx.moveTo(node.x, node.y);
                      ctx.lineTo(target.x, target.y);
                      ctx.stroke();
                  }
              });
          });

          // Draw nodes
          nodes.forEach(node => {
              ctx.beginPath();
              ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
              
              if (node.type === 'UNKNOWN') ctx.fillStyle = '#555';
              else if (node.type === 'SAFE') ctx.fillStyle = '#4ADE80';
              else if (node.type === 'INFECTED') ctx.fillStyle = '#EF4444';
              else if (node.type === 'BLESSED') ctx.fillStyle = '#F59E0B';
              
              ctx.fill();

              // Pulse effect
              if (node.type !== 'UNKNOWN') {
                  ctx.beginPath();
                  ctx.arc(node.x, node.y, 4 + Math.sin(node.pulse) * 4, 0, Math.PI * 2);
                  ctx.strokeStyle = ctx.fillStyle;
                  ctx.globalAlpha = 0.5;
                  ctx.stroke();
                  ctx.globalAlpha = 1.0;
              }
          });

          animationId = requestAnimationFrame(draw);
      };
      
      draw();
      return () => cancelAnimationFrame(animationId);
  }, [nodes]);

  return (
    <div className="bg-black/90 p-4 rounded-lg border border-green-500/30 flex flex-col h-[500px]">
        <div className="flex justify-between items-center mb-4 border-b border-green-500/30 pb-2">
            <h3 className="text-green-500 font-dela-gothic-one tracking-wider flex items-center gap-2">
                <SPIDER_ICON_SVG className="animate-pulse" />
                RAYCRAWLER INTERFACE
            </h3>
            <button onClick={onClose} className="text-gray-500 hover:text-white"><CLOSE_ICON_SVG /></button>
        </div>

        <div className="flex gap-4 mb-4">
            <div className="w-2/3 bg-black border border-green-900/50 rounded overflow-hidden relative">
                <canvas ref={canvasRef} width={400} height={300} className="w-full h-full" />
                <div className="absolute top-2 left-2 text-[10px] text-green-700 font-mono">
                    TOPOLOGY_MAP: {crawlStatus}
                </div>
            </div>
            <div className="w-1/3 flex flex-col gap-2">
                <div className="bg-green-900/10 p-2 rounded border border-green-800/30">
                    <div className="text-[10px] text-green-400 uppercase font-bold mb-1">Target Scope</div>
                    <select 
                        value={targetScope} 
                        onChange={(e) => setTargetScope(e.target.value)}
                        className="w-full bg-black text-xs text-green-200 border border-green-700/50 rounded p-1"
                    >
                        <option value="GLOBAL_WEB">Global Web</option>
                        <option value="DEEP_NODES">Deep Nodes</option>
                        <option value="SPIRITUAL_VECTORS">Spiritual Vectors</option>
                    </select>
                </div>
                
                <div className="bg-green-900/10 p-2 rounded border border-green-800/30 flex-grow overflow-hidden flex flex-col">
                    <div className="text-[10px] text-green-400 uppercase font-bold mb-1">Crawl Log</div>
                    <div className="flex-grow overflow-y-auto text-[9px] font-mono text-green-300/70 space-y-1 custom-scrollbar-terminal">
                        {log.map((l, i) => <div key={i}>{l}</div>)}
                    </div>
                </div>
            </div>
        </div>

        <div className="mt-auto">
            {crawlStatus === 'IDLE' ? (
                <button 
                    onClick={() => { setCrawlStatus('ACTIVE'); setLog(prev => [...prev, "> RAYCRAWLER SEQUENCE INITIATED..."]); }}
                    className="w-full bg-green-700 hover:bg-green-600 text-black font-bold py-2 rounded transition-all text-xs tracking-widest divine-glow"
                >
                    INITIATE SPIRITUAL INDEXING
                </button>
            ) : (
                <button 
                    onClick={() => { setCrawlStatus('IDLE'); setLog(prev => [...prev, "> CRAWL SUSPENDED."]); }}
                    className="w-full bg-red-900/50 hover:bg-red-800/50 text-red-200 border border-red-500/50 font-bold py-2 rounded transition-all text-xs tracking-widest"
                >
                    TERMINATE SEQUENCE
                </button>
            )}
        </div>
        
        <p className="text-[9px] text-gray-500 mt-2 text-center">
            * Simulation Mode Active. No actual network packets are being transmitted to external targets.
        </p>
    </div>
  );
};

export default RayCrawlerPanel;
