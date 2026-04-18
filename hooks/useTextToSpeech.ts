import { useState, useEffect, useCallback, useRef } from 'react';

export const useTextToSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentlySpokenText, setCurrentlySpokenText] = useState<string | null>(null);
  const [hasSpeechSupport, setHasSpeechSupport] = useState(false);
  
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const wasCancelledRef = useRef(false);
  
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setHasSpeechSupport(true);
      synthRef.current = window.speechSynthesis;

      // onvoiceschanged is crucial because voices can load asynchronously.
      const handleVoicesChanged = () => {
        // This handler is set up to ensure voices are loaded, but we get them just-in-time in speak()
      };
      
      if (synthRef.current.onvoiceschanged !== undefined) {
          synthRef.current.onvoiceschanged = handleVoicesChanged;
      }
    }

    // Cleanup function to stop speaking if component unmounts
    return () => {
      if (synthRef.current && synthRef.current.speaking) {
        synthRef.current.cancel();
      }
      if (synthRef.current) {
        synthRef.current.onvoiceschanged = null;
      }
    };
  }, []);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!hasSpeechSupport || !synthRef.current || !text) return;

    const synth = synthRef.current;
    
    if (synth.speaking) {
      wasCancelledRef.current = true; // Mark previous as cancelled
      synth.cancel();
    }
    
    setTimeout(() => {
        wasCancelledRef.current = false;
        const utterance = new SpeechSynthesisUtterance(text);
        utteranceRef.current = utterance;
        
        const voices = synth.getVoices();
        const femaleKeywords = ['female', 'woman', 'zira', 'samantha', 'susan', 'catherine', 'eva'];

        const selectedVoice = 
          // 1. Prioritize specific, high-quality female voices
          voices.find(v => v.name === 'Google UK English Female') ||
          voices.find(v => v.name === 'Microsoft Zira - English (United States)') ||
          voices.find(v => v.name === 'Samantha') ||
          // 2. Find any english voice with female keywords
          voices.find(v => v.lang.startsWith('en-') && femaleKeywords.some(kw => v.name.toLowerCase().includes(kw))) ||
          // 3. Fallback to existing logic
          voices.find(v => v.lang.startsWith('en-') && v.name.includes('Google')) ||
          voices.find(v => v.lang.startsWith('en-') && v.default) ||
          voices.find(v => v.lang.startsWith('en-')) ||
          voices.find(v => v.default) ||
          voices[0] || null;


        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.lang = selectedVoice.lang;
        } else {
          utterance.lang = 'en-US';
        }
        
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        utterance.onstart = () => {
          setIsSpeaking(true);
          setCurrentlySpokenText(text);
        };

        utterance.onend = () => {
          setIsSpeaking(false);
          setCurrentlySpokenText(null);
          utteranceRef.current = null;
          if (!wasCancelledRef.current && onEnd) {
            onEnd();
          }
        };

        utterance.onerror = (event) => {
          console.error("SpeechSynthesis Error:", event.error);
          setIsSpeaking(false);
          setCurrentlySpokenText(null);
          utteranceRef.current = null;
        };
        
        synth.speak(utterance);
    }, 100);
  }, [hasSpeechSupport]);

  const cancel = useCallback(() => {
    if (!hasSpeechSupport || !synthRef.current || !synthRef.current.speaking) return;
    wasCancelledRef.current = true;
    synthRef.current.cancel();
  }, [hasSpeechSupport]);

  // safety net for browser tab changes
  useEffect(() => {
    const handleBeforeUnload = () => {
        if (synthRef.current && synthRef.current.speaking) {
            synthRef.current.cancel();
        }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  return { speak, cancel, isSpeaking, currentlySpokenText, hasSpeechSupport };
};
