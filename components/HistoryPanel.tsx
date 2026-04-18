
import React, { useState, useMemo } from 'react';
import { Conversation } from '../types';
import { CLOSE_ICON_SVG, HISTORY_ICON_SVG, TRASH_ICON_SVG } from '../constants';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  onLoadConversation: (id: string) => void;
  onDeleteConversation: (id:string) => void;
  onNewChat: () => void;
  isLoading: boolean;
}

const HistorySkeletonLoader = () => (
    <div className="space-y-3 p-4">
        {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white/5 p-4 rounded-xl animate-pulse border border-white/5">
                <div className="h-4 bg-white/10 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-white/5 rounded w-1/2"></div>
            </div>
        ))}
    </div>
);

const HistoryPanel: React.FC<HistoryPanelProps> = ({
  isOpen, onClose, conversations, onLoadConversation, onDeleteConversation, onNewChat, isLoading
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredConversations = useMemo(() => 
    conversations.filter(conv => {
        if (!searchTerm) return true;
        const lower = searchTerm.toLowerCase();
        return conv.title.toLowerCase().includes(lower) || conv.messages.some(m => m.text?.toLowerCase().includes(lower));
    }), [conversations, searchTerm]
  );
  
  const formatDate = (timestamp: number) => {
    const d = new Date(timestamp);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return `Today, ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    return d.toLocaleDateString();
  };
  
  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Exorcise this log from the Archives?')) onDeleteConversation(id);
  };

  return (
    <div className={`fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}>
      <div
        className={`shadow-2xl transform transition-all duration-700 w-full max-w-md flex flex-col rounded-t-[40px] sm:rounded-[40px] max-h-[85vh] sm:max-h-[90vh] border border-[var(--theme-border-glass)] ${isOpen ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-20 opacity-0 scale-95'}`}
        onClick={(e) => e.stopPropagation()}
        style={{
            backgroundColor: 'var(--theme-panel-bg)',
            backdropFilter: 'blur(var(--theme-backdrop-blur))',
            boxShadow: '0 40px 100px rgba(0, 0, 0, 0.95), inset 0 0 40px rgba(0, 255, 128, 0.05)',
        }}
      >
        <header className="flex items-center justify-between p-7 border-b border-emerald-900/30 flex-shrink-0">
          <div className="flex items-center space-x-5">
            <HISTORY_ICON_SVG className="w-8 h-8 text-[var(--theme-primary)] animate-pulse shadow-[0_0_15px_rgba(0,255,128,0.5)]" />
            <div>
                <h2 className="text-2xl font-dela-gothic-one tracking-tight text-white">RESONANCE SCROLLS</h2>
                <p className="text-[10px] text-emerald-500/60 uppercase tracking-[0.4em] font-bold">Archives of the Fireline</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2.5 rounded-full text-emerald-900 hover:text-white transition-all hover:bg-emerald-500/10" aria-label="Close"><CLOSE_ICON_SVG className="w-6 h-6" /></button>
        </header>

        <div className="p-7 flex-shrink-0 border-b border-white/5 space-y-5">
            <button 
                onClick={onNewChat} 
                className="w-full text-center py-5 bg-[var(--theme-primary)] hover:brightness-110 text-black font-dela-gothic-one text-xs tracking-[0.4em] rounded-2xl transition-all shadow-[0_0_30px_rgba(0,255,128,0.4)] hover:scale-[1.03] active:scale-95"
            >
                START NEW COMMAND
            </button>
             <div className="relative">
                <input
                    type="search" 
                    placeholder="Search sacred logs..." 
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-black/60 text-emerald-50 placeholder-emerald-900/40 px-6 py-4 rounded-xl border border-emerald-900/20 focus:border-emerald-500 outline-none text-sm transition-all focus:ring-2 focus:ring-emerald-500/20"
                />
                <div className="absolute right-5 top-1/2 -translate-y-1/2 opacity-30 pointer-events-none">
                    <HISTORY_ICON_SVG className="w-5 h-5 text-emerald-400" />
                </div>
             </div>
        </div>

        <div className="flex-grow overflow-y-auto custom-scrollbar-themed p-5 space-y-4">
            {isLoading ? <HistorySkeletonLoader /> : filteredConversations.length === 0 ? (
                <div className="text-center text-emerald-900/40 py-24">
                    <HISTORY_ICON_SVG className="w-20 h-20 mx-auto mb-8 opacity-[0.03]" />
                    <p className="text-[10px] uppercase tracking-[0.5em] font-bold opacity-30 font-mono">No historical resonance found.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredConversations.map(conv => (
                        <div key={conv.id} className="relative group">
                            <button 
                                onClick={() => onLoadConversation(conv.id)} 
                                className="w-full text-left p-5 rounded-[22px] bg-black/50 hover:bg-emerald-950/20 transition-all flex justify-between items-center border border-white/5 hover:border-emerald-500/40 group/btn shadow-lg"
                            >
                                <div className="flex-1 truncate pr-5 font-prophetic">
                                    <h3 className="text-base font-bold text-emerald-50/90 group-hover/btn:text-emerald-400 transition-colors truncate tracking-wide uppercase">
                                        {conv.title}
                                    </h3>
                                    <div className="flex items-center gap-2.5 mt-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-900/50"></div>
                                        <p className="text-[9px] text-emerald-800 uppercase font-bold tracking-widest">
                                            {formatDate(conv.updatedAt)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-0.5 h-12 bg-gradient-to-b from-transparent via-emerald-500/30 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
                                    <button 
                                        onClick={(e) => handleDelete(e, conv.id)} 
                                        className="p-3 text-red-900/30 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-all"
                                        title="Exorcise Log"
                                    >
                                        <TRASH_ICON_SVG className="w-5 h-5" />
                                    </button>
                                </div>
                            </button>
                            {/* Hover Spectrum Glow */}
                            <div className="absolute -inset-px rounded-[22px] opacity-0 group-hover:opacity-10 pointer-events-none transition-opacity bg-gradient-to-r from-[var(--theme-zenith-blue)] via-[var(--theme-accent)] to-[var(--theme-zenith-rose)]"></div>
                        </div>
                    ))}
                </div>
            )}
        </div>
        <footer className="p-5 text-center flex flex-col items-center gap-2 border-t border-white/5 bg-black/20">
            <p className="text-[10px] text-emerald-900 font-mono uppercase tracking-[0.4em] opacity-40">Temporal Logs Secured // VQ2_STABLE</p>
            <div className="w-24 h-px bg-gradient-to-r from-transparent via-emerald-900/30 to-transparent"></div>
        </footer>
      </div>
    </div>
  );
};

export default HistoryPanel;
