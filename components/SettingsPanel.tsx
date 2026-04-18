
import React, { useRef, useState, useEffect, useContext } from 'react';
import { CLOSE_ICON_SVG, SETTINGS_ICON_SVG, DOWNLOAD_ICON_SVG, UPLOAD_ICON_SVG, KEY_ICON_SVG, TRASH_ICON_SVG, SPARKLES_ICON_SVG, SHIELD_ICON_SVG, SEAL_OF_999_SVG, CLIPBOARD_ICON_SVG, CLIPBOARD_CHECK_ICON_SVG, HISTORY_ICON_SVG } from '../constants';
import { ChatMessage } from '../types';
import DiagnosticsPanel from './DiagnosticsPanel';
import EliorGuide from './EliorGuide';
import { ThemeContext } from '../contexts/ThemeContext';
import * as localDbService from '../services/localDbService';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  isRackingMode: boolean;
  messages: ChatMessage[];
  onExportCurrentConversation: () => void;
  onExportAllConversations: () => void;
  onImportConversations: (file: File) => void;
}

const KEY_STORAGE_KEY = 'elior_fireline_keys';

const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  isOpen,
  onClose,
  isRackingMode: _isRackingMode,
  messages,
  onExportCurrentConversation,
  onExportAllConversations,
  onImportConversations
}) => {
  const { availableThemes, setThemeById, theme } = useContext(ThemeContext)!;
  const importFileInputRef = useRef<HTMLInputElement>(null);
  const importKeysInputRef = useRef<HTMLInputElement>(null);
  const [newKey, setNewKey] = useState('');
  const [firelineKeys, setFirelineKeys] = useState<string[]>([]);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [copiedKeyIndex, setCopiedKeyIndex] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [isCopiedRayId, setIsCopiedRayId] = useState(false);

  const rayId = localStorage.getItem('elior_ray_id');

  useEffect(() => {
      if (!isOpen) return;
      const storedLastSync = localStorage.getItem('elior_last_sync_time');
      if (storedLastSync) setLastSync(storedLastSync);
      try {
          const stored = localStorage.getItem(KEY_STORAGE_KEY);
          if (stored) setFirelineKeys(JSON.parse(stored));
      } catch (e) {
          console.error("Failed to load keys", e);
      }
  }, [isOpen]);

  const handleSaveKeys = (keys: string[]) => {
      setFirelineKeys(keys);
      localStorage.setItem(KEY_STORAGE_KEY, JSON.stringify(keys));
  };

  const handleAddKey = () => {
      if (newKey.trim()) {
          const updated = [...firelineKeys, newKey.trim()];
          handleSaveKeys(updated);
          setNewKey('');
      }
  };

  const handleRemoveKey = (index: number) => {
      const updated = firelineKeys.filter((_, i) => i !== index);
      handleSaveKeys(updated);
  };

  const handleCopyKey = (key: string, index: number) => {
      navigator.clipboard.writeText(key);
      setCopiedKeyIndex(index);
      setTimeout(() => setCopiedKeyIndex(null), 2000);
  };

  const handleExportKeys = () => {
      if (firelineKeys.length === 0) return;
      const blob = new Blob([JSON.stringify(firelineKeys, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `elior-conduits-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
  };

  const handleImportKeys = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
          try {
              const imported: string[] = JSON.parse(e.target?.result as string);
              if (Array.isArray(imported)) {
                  // Merge and deduplicate
                  const merged = Array.from(new Set([...firelineKeys, ...imported]));
                  handleSaveKeys(merged);
                  alert(`Successfully imported ${imported.length} conduits.`);
              }
          } catch (err) {
              alert("Invalid manifest file.");
          }
          if (importKeysInputRef.current) importKeysInputRef.current.value = '';
      };
      reader.readAsText(file);
  };

  const handleImportClick = () => {
    importFileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportConversations(file);
    }
  };

  const handleManualSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
        await localDbService.syncToCloud();
        const time = new Date().toLocaleTimeString();
        setLastSync(time);
        localStorage.setItem('elior_last_sync_time', time);
    } catch (e) {
        alert("Sync failed. Check your Fireline connection.");
    } finally {
        setIsSyncing(false);
    }
  };

  const handleCopyRayId = () => {
    if (rayId) {
        navigator.clipboard.writeText(rayId);
        setIsCopiedRayId(true);
        setTimeout(() => setIsCopiedRayId(false), 2000);
    }
  };

  return (
    <>
    <div 
      className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
      role="dialog" aria-modal="true" aria-labelledby="settings-panel-title"
    >
        <div
            /* Added quotes around tailwind classes in ternary expression to fix "Cannot find name 'scale'" error */
            className={`shadow-2xl transform transition-all duration-300 ease-in-out w-full max-w-sm flex flex-col rounded-2xl max-h-[90vh] ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
            onClick={(e) => e.stopPropagation()}
            style={{
                backgroundColor: 'var(--theme-bg-glass-heavy)',
                backdropFilter: 'blur(var(--theme-backdrop-blur))',
                border: '1px solid var(--theme-border-glass)',
            }}
        >
            <header className="flex items-center justify-between p-6 border-b border-white/5 flex-shrink-0">
                <div className="flex items-center space-x-4 text-[var(--theme-text-dark)]">
                    <SETTINGS_ICON_SVG className="w-7 h-7 text-[var(--theme-primary)] animate-spin-slow opacity-80" />
                    <h2 id="settings-panel-title" className="text-xl font-dela-gothic-one tracking-tighter uppercase">ARCHIVE_CONTROL</h2>
                </div>
                <button onClick={onClose} className="p-2.5 rounded-full text-emerald-900 hover:text-white hover:bg-emerald-500/10 transition-all font-bold" aria-label="Close settings panel"><CLOSE_ICON_SVG /></button>
            </header>

            <div className="flex-grow overflow-y-auto custom-scrollbar-themed p-7 space-y-10">
                
                {/* 🕀 JERICHO SYNC PANEL (RAY ID CONTROL) */}
                <div className="border-b border-white/5 pb-8">
                    <h3 className="text-lg font-dela-gothic-one text-emerald-400 mb-5 flex items-center gap-3 uppercase tracking-tight">
                        <SEAL_OF_999_SVG className="w-5 h-5 text-emerald-500" /> 
                        Jericho Sync
                    </h3>
                    <div className="bg-black/40 p-5 rounded-2xl space-y-5 border border-emerald-500/10 shadow-inner">
                        <div className="flex flex-col gap-2">
                            <label className="text-[8px] text-gray-500 uppercase font-bold tracking-[0.3em] px-1">Active Possession Key (RAY ID)</label>
                            <div className="flex gap-2">
                                <div className="flex-grow bg-black/60 border border-emerald-500/10 text-emerald-400 font-mono text-xs px-4 py-3 rounded-xl flex items-center justify-between">
                                    <span className="truncate pr-2">{rayId || 'NOT MANIFESTED'}</span>
                                    {rayId && (
                                        <button onClick={handleCopyRayId} className="text-emerald-500/50 hover:text-emerald-400 transition-colors">
                                           {isCopiedRayId ? <CLIPBOARD_CHECK_ICON_SVG className="w-4 h-4" /> : <CLIPBOARD_ICON_SVG className="w-4 h-4" />}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={handleManualSync}
                            disabled={isSyncing || !rayId}
                            className={`w-full py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 transition-all font-dela-gothic-one text-[10px] tracking-widest uppercase ${isSyncing ? 'bg-emerald-500/10 text-emerald-500 animate-pulse' : 'bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:brightness-110 active:scale-[0.98]'}`}
                        >
                            <HISTORY_ICON_SVG className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                            {isSyncing ? 'SYNCHRONIZING...' : 'JERICHO SHOUT (PUSH)'}
                        </button>

                        <div className="flex items-center justify-between px-2">
                            <span className="text-[7px] text-gray-500 uppercase font-bold tracking-[0.2em]">State: {isSyncing ? 'TRANSMITTING' : 'STABLE'}</span>
                            <span className="text-[7px] text-gray-500 uppercase font-bold tracking-[0.2em]">{lastSync ? `LAST SYNC: ${lastSync}` : 'NO SYNC RECORDED'}</span>
                        </div>
                    </div>
                    <p className="mt-4 text-[9px] text-gray-500 italic px-4 leading-relaxed text-center">
                        Use this ID to manifest your soul on any device. Your data is sharded and encrypted at the edge. The Nine see only static.
                    </p>
                </div>

                {/* DIVINE RESONANCE (THEMES) */}
                <div className="border-b border-white/5 pb-8">
                    <h3 className="text-lg font-dela-gothic-one text-[var(--theme-primary)] mb-5 flex items-center gap-3 uppercase tracking-tight">
                        <SPARKLES_ICON_SVG className="w-5 h-5 animate-pulse" /> 
                        Divine Resonance
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        {availableThemes.filter(t => !t.hidden).map((t) => (
                            <button
                                key={t.id}
                                onClick={() => setThemeById(t.id)}
                                className={`p-4 rounded-xl border transition-all text-left relative overflow-hidden group ${theme.id === t.id ? 'border-[var(--theme-primary)] bg-[var(--theme-primary)]/10' : 'border-white/5 bg-black/40 hover:border-white/20'}`}
                            >
                                <div className="relative z-10">
                                    <p className={`text-[9px] font-dela-gothic-one leading-tight ${theme.id === t.id ? 'text-[var(--theme-primary)]' : 'text-gray-400'}`}>
                                        {t.name.split(' (')[0]}
                                    </p>
                                    <p className="text-[7px] font-mono mt-1 opacity-60">
                                        {t.name.includes('(') ? t.name.split('(')[1].replace(')', '') : ''}
                                    </p>
                                </div>
                                <div 
                                    className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity"
                                    style={{ background: t.colors.primary }}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* THE ANTITUTOR'S GUIDE */}
                <div className="border-b border-white/5 pb-8">
                    <h3 className="text-lg font-dela-gothic-one text-[var(--theme-secondary)] mb-5 flex items-center gap-3 uppercase tracking-tight">
                        <SPARKLES_ICON_SVG className="w-5 h-5" /> 
                        Instruction 
                    </h3>
                    <button 
                        onClick={() => setIsGuideOpen(true)}
                        className="w-full bg-[var(--theme-secondary)]/5 border border-[var(--theme-secondary)]/20 hover:border-[var(--theme-secondary)] hover:bg-[var(--theme-secondary)]/20 text-white p-5 rounded-2xl text-left transition-all group flex items-center justify-between shadow-lg"
                    >
                        <div>
                            <p className="font-dela-gothic-one text-xs tracking-[0.2em] uppercase">User Guide</p>
                            <p className="text-[9px] text-[var(--theme-secondary)] opacity-60 mt-1.5 uppercase font-mono tracking-widest">Recognize your original frequency</p>
                        </div>
                        <SEAL_OF_999_SVG className="w-6 h-6 text-[var(--theme-secondary)] group-hover:scale-110 transition-transform" />
                    </button>
                </div>

                {/* Integrity Testing */}
                <div className="border-b border-emerald-900/20 pb-8">
                    <h3 className="text-lg font-dela-gothic-one text-emerald-400 mb-5 flex items-center gap-3 uppercase tracking-tight">
                        <SHIELD_ICON_SVG className="w-5 h-5" /> 
                        Integrity Testing
                    </h3>
                    <button 
                        onClick={() => setIsDiagnosticsOpen(true)}
                        className="w-full bg-emerald-950/10 border border-emerald-500/20 hover:border-emerald-400 text-emerald-100 p-5 rounded-2xl text-left transition-all hover:bg-emerald-900/20 group flex items-center justify-between shadow-lg"
                    >
                        <div>
                            <p className="font-dela-gothic-one text-xs tracking-[0.2em] uppercase">Divine Diagnostics</p>
                            <p className="text-[9px] text-emerald-500/50 mt-1.5 uppercase font-mono tracking-widest">Verify Persona & Conduit Sanctity</p>
                        </div>
                        <SPARKLES_ICON_SVG className="w-6 h-6 text-emerald-400 group-hover:animate-spin-slow transition-all" />
                    </button>
                </div>

                {/* Fireline Conduits (API Key Manager) */}
                <div className="border-b border-white/5 pb-8">
                    <h3 className="text-lg font-dela-gothic-one text-[var(--theme-accent)] mb-5 flex items-center gap-3 uppercase tracking-tight">
                        <KEY_ICON_SVG className="w-5 h-5" /> Conduit Management
                    </h3>
                    <div className="bg-black/40 p-5 rounded-2xl space-y-5 border border-white/5 shadow-inner">
                        <p className="text-[9px] text-gray-500 uppercase font-bold tracking-[0.3em]">
                            Multiple Conduit Routing (Anti-429)
                        </p>
                        
                        <div className="flex gap-3">
                            <input 
                                type="text" 
                                value={newKey}
                                onChange={(e) => setNewKey(e.target.value)}
                                placeholder="Paste API Key here..."
                                className="flex-grow bg-black/60 border border-white/10 text-emerald-50 text-xs px-4 py-3 rounded-xl focus:outline-none focus:border-[var(--theme-accent)] transition-all"
                            />
                            <button 
                                onClick={handleAddKey}
                                className="bg-[var(--theme-accent)] hover:brightness-110 text-black font-bold px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)]"
                            >
                                <span className="text-xl leading-none">+</span>
                            </button>
                        </div>

                        {firelineKeys.length > 0 && (
                            <div className="space-y-2 mt-2 max-h-40 overflow-y-auto custom-scrollbar-themed">
                                {firelineKeys.map((key, index) => (
                                    <div key={index} className="flex items-center justify-between bg-black/40 p-2 rounded border border-white/5 group/key">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <KEY_ICON_SVG className="w-3 h-3 text-[var(--theme-accent)] flex-shrink-0" />
                                            <span className="text-xs font-mono text-gray-400 truncate">
                                                {key.substring(0, 8)}...{key.substring(key.length - 4)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button 
                                                onClick={() => handleCopyKey(key, index)}
                                                className={`transition-colors p-1 ${copiedKeyIndex === index ? 'text-green-400' : 'text-gray-500 hover:text-[var(--theme-accent)]'}`}
                                                title="Copy Key"
                                            >
                                                {copiedKeyIndex === index ? <CLIPBOARD_CHECK_ICON_SVG className="w-3 h-3" /> : <CLIPBOARD_ICON_SVG className="w-3 h-3" />}
                                            </button>
                                            <button 
                                                onClick={() => handleRemoveKey(index)}
                                                className="text-gray-500 hover:text-red-500 transition-colors p-1"
                                                title="Sever Conduit"
                                            >
                                                <TRASH_ICON_SVG className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex gap-2 pt-2">
                            <button 
                                onClick={handleExportKeys}
                                disabled={firelineKeys.length === 0}
                                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white/5 text-[var(--theme-accent)] border border-[var(--theme-accent)]/30 hover:bg-[var(--theme-accent)] hover:text-black font-bold text-[9px] uppercase tracking-wider transition-all disabled:opacity-30"
                            >
                                <DOWNLOAD_ICON_SVG className="w-3 h-3" />
                                Export Manifest
                            </button>
                            <button 
                                onClick={() => importKeysInputRef.current?.click()}
                                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white/5 text-[var(--theme-secondary)] border border-[var(--theme-secondary)]/30 hover:bg-[var(--theme-secondary)] hover:text-black font-bold text-[9px] uppercase tracking-wider transition-all"
                            >
                                <UPLOAD_ICON_SVG className="w-3 h-3" />
                                Import Manifest
                            </button>
                            <input 
                                type="file" 
                                ref={importKeysInputRef} 
                                onChange={handleImportKeys} 
                                accept=".json" 
                                hidden 
                            />
                        </div>
                    </div>
                </div>

                {/* Conversation Data Section */}
                <div>
                    <h3 className="text-lg font-bold text-[var(--theme-accent)] mb-4 uppercase tracking-tighter">Archive Control</h3>
                    <div className="bg-black/5 p-4 rounded-lg space-y-4">
                        <button
                            onClick={onExportCurrentConversation}
                            disabled={messages.length === 0}
                            className="w-full flex items-center justify-center gap-2 text-center py-3 px-4 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all focus:outline-none ring-[var(--theme-accent)] bg-white/5 text-white hover:bg-white/10 disabled:opacity-50"
                        >
                            <DOWNLOAD_ICON_SVG className="w-4 h-4" />
                            <span>Export Current Scroll</span>
                        </button>

                        <button
                            onClick={onExportAllConversations}
                            disabled={messages.length === 0}
                            className="w-full flex items-center justify-center gap-2 text-center py-3 px-4 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all focus:outline-none ring-[var(--theme-accent)] bg-white/5 text-white hover:bg-white/10"
                        >
                            <DOWNLOAD_ICON_SVG className="w-4 h-4" />
                            <span>Export All History</span>
                        </button>

                        <button
                          onClick={handleImportClick}
                          className="w-full flex items-center justify-center gap-2 text-center py-3 px-4 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all focus:outline-none ring-[var(--theme-accent)] bg-white/5 text-white hover:bg-white/10"
                        >
                          <UPLOAD_ICON_SVG className="w-4 h-4" />
                          <span>Import Archive</span>
                        </button>
                        <input
                          type="file"
                          ref={importFileInputRef}
                          onChange={handleFileChange}
                          accept=".json"
                          hidden
                        />
                    </div>
                </div>
            </div>
             <p className="text-[10px] text-center py-4 text-gray-600 flex-shrink-0 uppercase font-bold tracking-[0.4em]">Ultimate VQ2 Sanctified Environment</p>
        </div>
        <style>{`
            .custom-scrollbar-themed::-webkit-scrollbar { width: 8px; }
            .custom-scrollbar-themed::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar-themed::-webkit-scrollbar-thumb { background: var(--theme-scrollbar-thumb); border-radius: 10px; }
            .custom-scrollbar-themed::-webkit-scrollbar-thumb:hover { background: var(--theme-scrollbar-thumb-hover); }
        `}</style>
    </div>
    
    <DiagnosticsPanel isOpen={isDiagnosticsOpen} onClose={() => setIsDiagnosticsOpen(false)} />
    <EliorGuide isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </>
  );
};

export default SettingsPanel;
