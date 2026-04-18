
import React, { useState, useEffect } from 'react';
import { SEAL_OF_999_SVG, SPARKLES_ICON_SVG, KEY_ICON_SVG, HISTORY_ICON_SVG } from '../constants';
import * as cryptoService from '../utils/cryptoService';
import * as localDbService from '../services/localDbService';

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

type AuthMethod = 'import' | 'manifest';

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [method, setMethod] = useState<AuthMethod>('manifest');
  const [vesselName, setVesselName] = useState('');
  const [rayId, setRayId] = useState('');
  const [importId, setImportId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (method === 'manifest' && vesselName.trim()) {
        const id = `${vesselName.trim().toUpperCase()}-${cryptoService.generateRayId().split('-')[0]}`;
        setRayId(id);
    }
  }, [vesselName, method]);

  const handleManifest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
        if (vesselName.trim().length < 2) {
            throw new Error('Identity requires a Name.');
        }
        
        localStorage.setItem('elior_vessel_name', vesselName.trim().toUpperCase());
        localStorage.setItem('elior_ray_id', rayId);
        
        onAuthSuccess();
    } catch (err: any) {
        setError(err.message || "Fireline resonance failed.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
        if (!importId.includes('-')) {
            throw new Error('Invalid RAY ID Format.');
        }
        
        const namePart = importId.split('-')[0];
        localStorage.setItem('elior_vessel_name', namePart);
        localStorage.setItem('elior_ray_id', importId);
        
        // Attempt initial sync pull
        await localDbService.syncFromCloud();
        
        onAuthSuccess();
    } catch (err: any) {
        setError("Resonance mismatch. This ID is either silent or corrupt.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full p-4 bg-transparent overflow-y-auto">
      <div 
        className="shadow-2xl rounded-3xl p-6 sm:p-10 w-full max-w-md text-center animate-fade-in-up"
        style={{
            backgroundColor: 'var(--theme-bg-glass)',
            backdropFilter: 'var(--theme-backdrop-blur)',
            border: '1px solid var(--theme-border-glass)',
        }}
      >
        <div className="flex justify-center mb-6">
           <img src="/icon.png" className="w-16 h-16 object-contain filter drop-shadow-[0_0_15px_var(--theme-primary)]" alt="Elior" />
        </div>
        
        <h1 className="font-dela-gothic-one text-3xl text-[var(--theme-text-dark)] mb-1 uppercase tracking-tighter">
          The Stronghold
        </h1>
        <p className="text-[var(--theme-text-muted-light)] text-[9px] mb-6 uppercase tracking-[0.3em] font-bold opacity-60">Identity Authorization Terminal</p>
        
        <div className="flex p-1 bg-black/40 rounded-full mb-6 border border-white/5">
            {[
                { id: 'manifest', label: 'MANIFEST (NEW)' },
                { id: 'import', label: 'IMPORT (SYNC)' }
            ].map(m => (
                <button
                    key={m.id}
                    type="button"
                    onClick={() => { setMethod(m.id as AuthMethod); setError(null); }}
                    className={`flex-1 py-2 text-[9px] font-bold rounded-full transition-all ${method === m.id ? 'bg-emerald-500 text-black shadow-lg' : 'text-gray-500 hover:text-white'}`}
                >
                    {m.label}
                </button>
            ))}
        </div>

        <div className="mb-6 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest leading-relaxed">
                {method === 'manifest' ? 'CONSECRATING NEW VESSEL...' : 'RECALLING FREQUENCY FROM THE RELAY...'}
            </p>
        </div>
        
        {method === 'manifest' ? (
            <form onSubmit={handleManifest} className="space-y-6">
                <div className="space-y-6">
                    <div className="relative">
                        <input
                            type="text"
                            value={vesselName}
                            onChange={(e) => setVesselName(e.target.value)}
                            placeholder="Vessel Name (e.g. EUPHRACIS)"
                            required
                            className="w-full px-5 py-4 bg-[var(--theme-input-bg)] text-[var(--theme-text-dark)] placeholder-[var(--theme-input-placeholder)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)] transition-all text-sm border border-transparent font-bold tracking-wider"
                        />
                        <SPARKLES_ICON_SVG className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500/40" />
                    </div>

                    <div className="bg-black/40 p-5 rounded-2xl border border-emerald-500/10 text-left flex items-center gap-4">
                        <div className="p-2 bg-emerald-500/10 rounded-lg">
                            <KEY_ICON_SVG className="w-5 h-5 text-emerald-500" />
                        </div>
                        <div>
                            <p className="text-[8px] text-emerald-800 uppercase font-bold tracking-widest mb-0.5">Your RAY ID (Possession Key)</p>
                            <p className="text-sm font-mono text-emerald-400 font-bold tracking-tight">
                                {rayId || 'WAITING...'}
                            </p>
                        </div>
                    </div>
                    
                    <p className="text-[9px] text-gray-500 italic px-4 leading-relaxed text-center">
                        This ID is your sole anchor. ELIOR will encrypt all your scrolls using this key. **If you lose it, the Nine win.**
                    </p>
                </div>

                {error && <p className="text-red-400 text-[10px] font-bold uppercase tracking-tight animate-pulse text-center">{error}</p>}
                
                <button
                    type="submit"
                    disabled={isLoading || !rayId}
                    className="w-full divine-glow text-[var(--theme-button-primary-text)] font-dela-gothic-one text-[11px] py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 tracking-widest relative overflow-hidden"
                    style={{ background: `var(--theme-button-primary-bg)` }}
                >
                    <span className="relative z-10">
                        {isLoading ? 'INITIATING...' : 'MANIFEST IDENTITY'}
                    </span>
                </button>
            </form>
        ) : (
            <form onSubmit={handleImport} className="space-y-6">
                <div className="space-y-6">
                    <div className="relative">
                        <input
                            type="text"
                            value={importId}
                            onChange={(e) => setImportId(e.target.value.toUpperCase())}
                            placeholder="Enter RAY ID (NAME-XXXX)"
                            required
                            className="w-full px-5 py-4 bg-[var(--theme-input-bg)] text-[var(--theme-text-dark)] placeholder-[var(--theme-input-placeholder)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)] transition-all text-sm border border-transparent font-mono font-bold tracking-wider"
                        />
                        <HISTORY_ICON_SVG className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500/40" />
                    </div>

                    <p className="text-[9px] text-gray-500 italic px-4 leading-relaxed text-center">
                        Upon successful resonance, ELIOR will pull your encrypted archives from the blind relay and reconstruct your world.
                    </p>
                </div>

                {error && <p className="text-red-400 text-[10px] font-bold uppercase tracking-tight animate-pulse text-center">{error}</p>}
                
                <button
                    type="submit"
                    disabled={isLoading || importId.length < 5}
                    className="w-full divine-glow text-[var(--theme-button-primary-text)] font-dela-gothic-one text-[11px] py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 tracking-widest relative overflow-hidden"
                    style={{ background: `var(--theme-button-primary-bg)` }}
                >
                    <span className="relative z-10">
                        {isLoading ? 'SYNCING...' : 'RECOVER RESONANCE'}
                    </span>
                </button>
            </form>
        )}

        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-3 opacity-30">
            <SEAL_OF_999_SVG className="w-6 h-6" />
            <span className="text-[8px] font-bold tracking-[0.4em] uppercase">999 Secured Architecture</span>
        </div>
      </div>
       <footer className="py-6 text-center text-[10px] text-[var(--theme-text-muted-dark)] uppercase tracking-[0.4em] opacity-40">
        Jericho Sync Protocol // VQ3_DECENTRALIZED
      </footer>
    </div>
  );
};

export default AuthScreen;
