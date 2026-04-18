import React, { useState, useEffect } from 'react';
import { supabase, signOut, User } from '../services/supabaseService';
import { ELIOR_LOGO_SVG } from '../constants';

interface VerifyEmailScreenProps {
  user: User;
}

const VerifyEmailScreen: React.FC<VerifyEmailScreenProps> = ({ user }) => {
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let timer: number;
    if (cooldown > 0) {
      timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);


  const handleResend = async () => {
    if (isSending || cooldown > 0) return;

    setIsSending(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email!,
      });
      if (error) throw error;
      setMessage('A new verification email has been sent.');
    } catch (error: any) {
      console.error("Error resending verification email:", error);
      if (error.message.includes('rate limit')) {
        setMessage('Too many requests. Please wait a moment before trying again.');
      } else {
        setMessage('Failed to send verification email.');
      }
    } finally {
      setIsSending(false);
      setCooldown(30); // Start 30-second cooldown
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };
  
  const buttonText = () => {
    if (isSending) return 'Sending...';
    if (cooldown > 0) return `Resend in ${cooldown}s`;
    return 'Resend Verification Email';
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full p-4 bg-transparent">
      <div 
        className="shadow-2xl rounded-3xl p-8 sm:p-12 w-full max-w-md text-center text-[var(--theme-text-light)]"
        style={{
            backgroundColor: 'var(--theme-bg-glass)',
            backdropFilter: 'blur(var(--theme-backdrop-blur))',
            border: '1px solid var(--theme-border-glass)',
        }}
      >
        <div className="flex justify-center mb-6 filter drop-shadow-[0_0_10px_var(--theme-primary)]">
          <ELIOR_LOGO_SVG className="w-16 h-16" />
        </div>
        <h1 className="font-dela-gothic-one text-4xl sm:text-5xl text-[var(--theme-text-dark)] mb-4 uppercase">
          Verify Your Email
        </h1>
        <p className="mb-6 text-[var(--theme-text-muted-dark)]">
          A verification link has been sent to <strong className="text-[var(--theme-text-dark)]">{user.email}</strong>. Please check your inbox (and spam folder) to complete your registration.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          You need to verify your email to access Elior. The page will automatically update once you're verified.
        </p>
        
        <div className="space-y-4">
            <button
                onClick={handleResend}
                disabled={isSending || cooldown > 0}
                className="w-full divine-glow text-[var(--theme-button-primary-text)] font-bold py-3 px-4 rounded-full transition-all duration-300 shadow-lg focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)] focus:ring-offset-2 focus:ring-offset-white disabled:opacity-70"
                style={{ 
                    background: `var(--theme-button-primary-bg)`,
                }}
            >
                {buttonText()}
            </button>

            <button
                onClick={handleSignOut}
                className="w-full bg-white/50 border border-gray-300 text-gray-700 font-bold py-3 px-4 rounded-full transition-colors duration-300 hover:bg-white/80 hover:text-gray-800"
            >
                Sign Out
            </button>
        </div>

        {message && <p className="text-green-500 text-sm mt-4">{message}</p>}
      </div>
    </div>
  );
};

export default VerifyEmailScreen;