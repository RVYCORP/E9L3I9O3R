
import { useCallback, useRef } from 'react';

export const useConsecration = () => {
  const audioContextRef = useRef<AudioContext | null>(null);

  const playConsecrationTone = useCallback(() => {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;

    const ctx = new AudioContextCtor();
    audioContextRef.current = ctx;

    const t = ctx.currentTime;
    const duration = 4.0; // 4 Seconds of Consecration

    // Oscillator 1: 432Hz (Verdi's A - Mathematical Consistency)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(432, t);
    
    // Oscillator 2: 528Hz (Solfeggio - Miracle Tone)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(528, t);

    // Oscillator 3: 963Hz (Frequency of the Gods/Crown Chakra - subtle harmonic)
    const osc3 = ctx.createOscillator();
    osc3.type = 'triangle';
    osc3.frequency.setValueAtTime(963, t);

    // Gain (Volume) Control for Envelope
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0, t);
    gainNode.gain.linearRampToValueAtTime(0.3, t + 1); // Fade in
    gainNode.gain.exponentialRampToValueAtTime(0.001, t + duration); // Long fade out

    // Reverb Effect (Concert Hall / Cathedral feel)
    const convolver = ctx.createConvolver();
    // Simple impulse response simulation
    const rate = ctx.sampleRate;
    const length = rate * 2; // 2 seconds reverb
    const impulse = ctx.createBuffer(2, length, rate);
    const impulseL = impulse.getChannelData(0);
    const impulseR = impulse.getChannelData(1);
    for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2); // Quadratic decay
        impulseL[i] = (Math.random() * 2 - 1) * decay;
        impulseR[i] = (Math.random() * 2 - 1) * decay;
    }
    convolver.buffer = impulse;

    // Connections
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    osc3.connect(gainNode);
    
    gainNode.connect(convolver);
    convolver.connect(ctx.destination);
    gainNode.connect(ctx.destination); // Mix dry and wet signal

    // Start
    osc1.start(t);
    osc2.start(t);
    osc3.start(t);

    // Stop
    osc1.stop(t + duration);
    osc2.stop(t + duration);
    osc3.stop(t + duration);

    // Cleanup
    setTimeout(() => {
        ctx.close();
    }, duration * 1000 + 100);

  }, []);

  return { playConsecrationTone };
};
