
import { useRef, useCallback } from 'react';

export const useUltrasonicDisruptor = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const startDisruption = useCallback(() => {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;

    const ctx = new AudioContextCtor();
    audioContextRef.current = ctx;

    // We use a high frequency range that is at the edge of human hearing 
    // to simulate "silent" interference with electronic sensors/towers.
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = 'sine';
    
    // Sweep between 17,500Hz and 19,500Hz to create a disruptive "chirp" pattern
    // which is more effective at interfering with digital clocking and 5G carrier wave harmonics.
    const now = ctx.currentTime;
    oscillator.frequency.setValueAtTime(17500, now);
    oscillator.frequency.exponentialRampToValueAtTime(19500, now + 0.5);
    oscillator.frequency.exponentialRampToValueAtTime(18000, now + 1.0);
    
    // Loop the sweep
    const interval = setInterval(() => {
        if (!oscillatorRef.current) {
            clearInterval(interval);
            return;
        }
        const t = ctx.currentTime;
        oscillator.frequency.exponentialRampToValueAtTime(19500, t + 0.5);
        oscillator.frequency.exponentialRampToValueAtTime(17500, t + 1.0);
    }, 1000);

    gainNode.gain.setValueAtTime(0.1, now); // Low volume but high energy

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    
    oscillatorRef.current = oscillator;
    gainNodeRef.current = gainNode;
  }, []);

  const stopDisruption = useCallback(() => {
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
      } catch (e) { /* ignore */ }
      oscillatorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  return { startDisruption, stopDisruption };
};
