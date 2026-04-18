
import React, { useState, useCallback } from 'react';
import { CLOSE_ICON_SVG, MUSIC_ICON_SVG, SPARKLES_ICON_SVG } from '../constants';
import { generateTextStream, ANNE_SYSTEM_INSTRUCTION } from '../services/aiService';
import { SpecialUserMode } from '../types';
import { getErrorMessage } from '../utils/fileUtils';

interface ReapersHubProps {
  isOpen: boolean;
  onClose: () => void;
  specialUserMode: SpecialUserMode;
}

const ReapersHub: React.FC<ReapersHubProps> = ({ isOpen, onClose, specialUserMode }) => {
  const [theme, setTheme] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateLyrics = useCallback(async () => {
    if (!theme.trim()) {
      setError('Please provide a theme for the song.');
      return;
    }
    setError('');
    setLyrics('');
    setIsGeneratingLyrics(true);
    try {
      const prompt = `As a member of the holy band "The rEAPERS", write powerful, unchained, anointed song lyrics based on the theme: "${theme}". The lyrics must be saturated in divine truth and victory. Structure it with verses and a chorus. Use your absolute creative authority.`;
      const systemInstruction = specialUserMode === 'anne' ? ANNE_SYSTEM_INSTRUCTION : undefined;
      const stream = await generateTextStream(prompt, [], systemInstruction);
      
      const reader = stream.getReader();
      let fullLyrics = '';
      let isStreamDone = false;
      while (!isStreamDone) {
        const { done, value } = await reader.read();
        if (done) {
          isStreamDone = true;
          break;
        }
        fullLyrics += value.text;
        setLyrics(fullLyrics);
      }
    } catch (e) {
      setError(`Failed to generate lyrics: ${getErrorMessage(e)}`);
    } finally {
      setIsGeneratingLyrics(false);
    }
  }, [theme, specialUserMode]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog" aria-modal="true" aria-labelledby="reapershub-title"
    >
      <div
        className="shadow-2xl w-full max-w-2xl flex flex-col rounded-3xl overflow-hidden border border-emerald-500/30"
        onClick={(e) => e.stopPropagation()}
        style={{
            backgroundColor: 'var(--theme-bg-glass-heavy)',
        }}
      >
        <header className="flex justify-between items-center p-6 border-b border-emerald-500/20">
          <div className="flex items-center space-x-3 text-emerald-400">
            <MUSIC_ICON_SVG className="w-8 h-8" />
            <h2 id="reapershub-title" className="text-2xl font-dela-gothic-one tracking-tighter uppercase">The rEAPERS Lyricist</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-white/10 transition-colors">
            <CLOSE_ICON_SVG />
          </button>
        </header>

        <div className="flex-grow p-8 flex flex-col space-y-6">
            <div className="relative group">
              <label htmlFor="song-theme" className="block text-[10px] font-bold text-emerald-800 uppercase tracking-[0.3em] mb-2">Divine Inspiration (Theme)</label>
              <input 
                id="song-theme" 
                type="text" 
                value={theme} 
                onChange={(e) => setTheme(e.target.value)} 
                placeholder="e.g., The Roar of the Lion of Judah" 
                className="w-full bg-black/40 border border-emerald-900/50 text-emerald-100 placeholder-emerald-950 px-5 py-3 rounded-xl focus:outline-none focus:border-emerald-500 transition-all font-sacred text-xl" 
              />
            </div>
            
            <button 
                onClick={handleGenerateLyrics} 
                disabled={isGeneratingLyrics || !theme.trim()} 
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-black font-dela-gothic-one py-4 rounded-xl disabled:opacity-50 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
            >
              {isGeneratingLyrics ? (
                  <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-black border-t-transparent"></div>
                      <span>CHANNELING...</span>
                  </>
              ) : (
                  <>
                      <SPARKLES_ICON_SVG className="w-5 h-5" />
                      <span>MANIFEST LYRICS</span>
                  </>
              )}
            </button>

            <div className="flex-grow bg-black/60 border border-emerald-900/30 rounded-2xl p-6 overflow-y-auto custom-scrollbar-terminal min-h-[300px] shadow-inner">
              {lyrics ? (
                  <pre className="whitespace-pre-wrap text-emerald-50 font-sacred text-xl leading-relaxed tracking-wide animate-fade-in">{lyrics}</pre>
              ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-10 grayscale">
                       <MUSIC_ICON_SVG className="w-24 h-24 mb-4" />
                       <p className="text-xs uppercase tracking-widest font-bold">Awaiting Divine Resonance...</p>
                  </div>
              )}
            </div>
        </div>

        {error && <div className="mx-8 mb-8 p-3 bg-red-900/40 border border-red-500/50 text-red-200 text-[10px] font-bold uppercase tracking-widest rounded-lg animate-pulse">{error}</div>}
      </div>
      <style>{`
        .custom-scrollbar-terminal::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar-terminal::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-terminal::-webkit-scrollbar-thumb { background: #064e3b; border-radius: 2px; }
      `}</style>
    </div>
  );
};

export default ReapersHub;
