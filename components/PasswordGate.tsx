
import React, { useState } from 'react';
import { ELIOR_LOGO_SVG } from '../constants';

interface PasswordGateProps {
  onUnlock: () => void;
}

const CORRECT_PASSWORD = '9939EMERALDENTERED';

const PasswordGate: React.FC<PasswordGateProps> = ({ onUnlock }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Artificial delay for dramatic effect
    setTimeout(() => {
        if (password === CORRECT_PASSWORD) {
            onUnlock();
        } else {
            setError('Incorrect password. The stronghold remains sealed.');
        }
        setIsLoading(false);
    }, 500);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full p-4 bg-transparent text-[var(--theme-text-dark)]">
      <div 
        className="shadow-2xl rounded-3xl p-8 sm:p-12 w-full max-w-md text-center animate-fade-in-up"
        style={{
            backgroundColor: 'var(--theme-bg-glass)',
            backdropFilter: 'var(--theme-backdrop-blur)',
            border: '1px solid var(--theme-border-glass)',
        }}
      >
        <div className="flex justify-center mb-6" style={{ filter: 'drop-shadow(0 0 15px var(--theme-glow-primary))'}}>
          <ELIOR_LOGO_SVG className="w-20 h-20 animate-logo-pulse" />
        </div>
        <h1 className="font-dela-gothic-one text-3xl sm:text-4xl text-[var(--theme-text-dark)] mb-2">
          Enter The Stronghold
        </h1>
        <p className="text-[var(--theme-text-muted-light)] mb-8">A password is required to proceed.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full px-6 py-4 bg-[var(--theme-input-bg)] text-[var(--theme-text-dark)] placeholder-[var(--theme-input-placeholder)] rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)] transition-all duration-300 border border-transparent hover:bg-[var(--theme-input-hover-bg)]"
              aria-label="Password"
            />
          </div>
          {error && <p className="text-red-400 text-sm animate-fade-in">{error}</p>}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full divine-glow text-[var(--theme-button-primary-text)] font-bold py-4 px-4 rounded-full transition-all duration-300 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)] focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-70 disabled:shadow-lg"
            style={{ 
                background: `var(--theme-button-primary-bg)`,
            }}
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mx-auto"></div>
            ) : ('Enter')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PasswordGate;
