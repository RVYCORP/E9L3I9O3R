import React, { useState, useEffect, useCallback } from 'react';
import { PrayerJournalEntry } from '../types';
import { CLOSE_ICON_SVG, QUILL_ICON_SVG, TRASH_ICON_SVG, PENCIL_ICON_SVG, CHECK_ICON_SVG } from '../constants';
import * as localDbService from '../services/localDbService';
import { getErrorMessage } from '../utils/fileUtils';

interface PrayerJournalPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: { id: string, name: string } | null;
}

const PrayerJournalPanel: React.FC<PrayerJournalPanelProps> = ({ isOpen, onClose, currentUser }) => {
  const [entries, setEntries] = useState<PrayerJournalEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState<Partial<PrayerJournalEntry> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const loadEntries = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    setError(null);
    try {
      const fetchedEntries = await localDbService.getJournalEntries(currentUser.id);
      setEntries(fetchedEntries);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);
  
  useEffect(() => {
    if (isOpen && currentUser) {
      loadEntries();
    }
  }, [isOpen, currentUser, loadEntries]);

  const handleSelectEntry = (entry: PrayerJournalEntry) => {
    setCurrentEntry(entry);
  };

  const handleNewEntry = () => {
    setCurrentEntry({ content: '' });
  };
  
  const handleSaveEntry = async () => {
    if (!currentUser || !currentEntry || typeof currentEntry.content !== 'string') return;
    setIsLoading(true);
    setError(null);
    try {
        const entryToSave: PrayerJournalEntry = {
            id: currentEntry.id || `journal-${Date.now()}`,
            user_id: currentUser.id,
            content: currentEntry.content || '',
            created_at: currentEntry.created_at || new Date().toISOString(),
        };
        const savedEntry = await localDbService.upsertJournalEntry(entryToSave);
        await loadEntries(); // Reload all entries to get the latest list
        setCurrentEntry(savedEntry); // Keep the saved entry in view
    } catch (e) {
        setError(getErrorMessage(e));
    } finally {
        setIsLoading(false);
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!currentUser || !window.confirm("Are you sure you want to permanently delete this prayer?")) return;
    setIsLoading(true);
    setError(null);
    try {
        await localDbService.deleteJournalEntry(entryId);
        setCurrentEntry(null); // Clear the editor
        await loadEntries(); // Refresh the list
    } catch (e) {
        setError(getErrorMessage(e));
    } finally {
        setIsLoading(false);
    }
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
    });
  };

  return (
    <div
      className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
      aria-hidden={!isOpen}
    >
      <div
        className={`shadow-2xl transform transition-all duration-300 ease-in-out w-full max-w-4xl flex flex-col rounded-2xl h-full max-h-[90vh] ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="journal-panel-title"
        style={{
            backgroundColor: 'var(--theme-bg-glass-heavy)',
            backdropFilter: 'blur(var(--theme-backdrop-blur))',
            border: '1px solid var(--theme-border-glass)',
        }}
      >
        <header className="flex items-center justify-between p-4 border-b border-[var(--theme-border-glass)] flex-shrink-0">
          <div className="flex items-center space-x-3 text-[var(--theme-text-dark)]">
            <QUILL_ICON_SVG />
            <h2 id="journal-panel-title" className="text-xl font-bold">Prayer Journal</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-[var(--theme-text-muted-dark)] hover:bg-black/10" aria-label="Close prayer journal"><CLOSE_ICON_SVG /></button>
        </header>

        <div className="flex flex-grow overflow-hidden">
            {/* Entry List */}
            <div className="w-1/3 border-r border-[var(--theme-border-glass)] flex flex-col">
                <div className="p-3 border-b border-[var(--theme-border-glass)]">
                    <button
                        onClick={handleNewEntry}
                        className="w-full flex items-center justify-center space-x-2 bg-[var(--theme-accent)] text-black font-semibold py-2 rounded-lg hover:opacity-90"
                    >
                        <PENCIL_ICON_SVG />
                        <span>New Prayer</span>
                    </button>
                </div>
                <div className="flex-grow overflow-y-auto custom-scrollbar-themed">
                    {isLoading && entries.length === 0 && <p className="text-center p-4 text-[var(--theme-text-muted-dark)]">Loading...</p>}
                    {entries.map(entry => (
                        <button
                            key={entry.id}
                            onClick={() => handleSelectEntry(entry)}
                            className={`w-full text-left p-3 border-b border-[var(--theme-border-glass)] hover:bg-black/20 ${currentEntry?.id === entry.id ? 'bg-[var(--theme-accent)]/20' : ''}`}
                        >
                            <p className="text-sm font-semibold truncate text-[var(--theme-text-dark)]">
                                {entry.content?.split('\n')[0] || 'Untitled Prayer'}
                            </p>
                            <p className="text-xs text-[var(--theme-text-muted-dark)] mt-1">
                                {formatDate(entry.created_at)}
                            </p>
                        </button>
                    ))}
                </div>
            </div>
            {/* Editor */}
            <div className="w-2/3 flex flex-col">
                {currentEntry ? (
                    <>
                        <div className="flex-grow p-4">
                            <textarea
                                value={currentEntry.content || ''}
                                onChange={(e) => setCurrentEntry(prev => prev ? { ...prev, content: e.target.value } : null)}
                                placeholder="Pour out your heart to the Father..."
                                className="w-full h-full bg-transparent text-[var(--theme-text-light)] placeholder-[var(--theme-text-muted-dark)] focus:outline-none resize-none custom-scrollbar-themed"
                            />
                        </div>
                        <div className="flex-shrink-0 p-4 border-t border-[var(--theme-border-glass)] flex justify-between items-center">
                            {currentEntry.id && (
                                <button
                                    onClick={() => handleDeleteEntry(currentEntry.id!)}
                                    className="flex items-center space-x-2 text-red-500 hover:text-red-400 font-semibold px-4 py-2 rounded-lg hover:bg-red-500/10"
                                    disabled={isLoading}
                                >
                                    <TRASH_ICON_SVG />
                                    <span>Delete</span>
                                </button>
                            )}
                            <button
                                onClick={handleSaveEntry}
                                className="flex items-center space-x-2 bg-green-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                                disabled={isLoading || typeof currentEntry.content !== 'string'}
                            >
                                <CHECK_ICON_SVG />
                                <span>{isLoading ? 'Saving...' : 'Save Prayer'}</span>
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-[var(--theme-text-muted-dark)] p-8">
                        <QUILL_ICON_SVG className="w-16 h-16 opacity-50 mb-4" />
                        <h3 className="text-lg font-semibold">Select a prayer to read or create a new one.</h3>
                        <p className="mt-2 text-sm">"Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God."</p>
                        <p className="mt-1 text-xs font-semibold">- Philippians 4:6</p>
                    </div>
                )}
            </div>
        </div>
        
        {error && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-800/80 text-white px-4 py-2 rounded-lg text-sm">{error}</div>
        )}

      </div>
        <style>{`
            .custom-scrollbar-themed::-webkit-scrollbar { width: 6px; }
            .custom-scrollbar-themed::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar-themed::-webkit-scrollbar-thumb { background: var(--theme-scrollbar-thumb); border-radius: 3px; }
            .custom-scrollbar-themed::-webkit-scrollbar-thumb:hover { background: var(--theme-scrollbar-thumb-hover); }
        `}</style>
    </div>
  );
};

export default PrayerJournalPanel;
