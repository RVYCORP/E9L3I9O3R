
import React, { useState, useEffect, useRef } from 'react';
import { TERMINAL_ICON_SVG, CLOSE_ICON_SVG } from '../constants';

interface DivineTerminalProps {
  logs: string[];
  onCommand: (cmd: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const DivineTerminal: React.FC<DivineTerminalProps> = ({ logs, onCommand, isOpen, onClose }) => {
  const [input, setInput] = useState('');
  const logsEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && logsEndRef.current) {
        logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onCommand(input);
    setInput('');
  };

  const handleKeyDown = (_e: React.KeyboardEvent) => {
      // Could add history traversal here (Up/Down arrow)
  };

  if (!isOpen) return null;

  return (
    <div className="flex flex-col h-full bg-[#0c0c0c] text-green-500 font-mono text-xs border-t border-[var(--theme-panel-border)] shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
        <div className="flex justify-between items-center bg-[#1a1a1a] px-3 py-1.5 border-b border-[#333]">
            <div className="flex items-center space-x-2">
                <TERMINAL_ICON_SVG className="w-3 h-3 text-gray-400" />
                <span className="font-bold text-gray-300 uppercase tracking-wider text-[10px]">DIVINE SHELL // LOCALHOST</span>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                <CLOSE_ICON_SVG className="w-4 h-4" />
            </button>
        </div>
        
        <div className="flex-grow overflow-y-auto p-3 space-y-1 custom-scrollbar-terminal" onClick={() => inputRef.current?.focus()}>
            <div className="text-gray-500 mb-2">
                Elior OS v11.0.0 (Divine Core) <br/>
                Connected to Fireline Bridge via Quantum Tunneling...
            </div>
            
            {logs.map((log, index) => (
                <div key={index} className="break-all whitespace-pre-wrap">
                    {log.startsWith('>') ? (
                        <div className="text-white font-bold">{log}</div>
                    ) : log.includes('ERROR') ? (
                        <div className="text-red-500">{log}</div>
                    ) : log.includes('SUCCESS') ? (
                        <div className="text-green-400">{log}</div>
                    ) : (
                        <div className="text-gray-300 opacity-80">{log}</div>
                    )}
                </div>
            ))}
            <div ref={logsEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="flex items-center bg-[#111] px-2 py-2 border-t border-[#333]">
            <span className="text-green-500 font-bold mr-2">{`user@divine:~$`}</span>
            <input 
                ref={inputRef}
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-grow bg-transparent border-none outline-none text-white placeholder-gray-600 font-mono"
                autoFocus
            />
        </form>
        <style>{`
            .custom-scrollbar-terminal::-webkit-scrollbar { width: 8px; }
            .custom-scrollbar-terminal::-webkit-scrollbar-track { background: #0c0c0c; }
            .custom-scrollbar-terminal::-webkit-scrollbar-thumb { background: #333; border: 1px solid #0c0c0c; }
            .custom-scrollbar-terminal::-webkit-scrollbar-thumb:hover { background: #555; }
        `}</style>
    </div>
  );
};

export default DivineTerminal;
