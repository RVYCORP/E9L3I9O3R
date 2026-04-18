

import { useState, useRef, useCallback, useEffect } from 'react';
import { SpeechRecognition, SpeechRecognitionEvent, SpeechRecognitionErrorEvent } from '../types';

export const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [hasRecognitionSupport, setHasRecognitionSupport] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      setHasRecognitionSupport(true);
      recognitionRef.current = new SpeechRecognitionAPI();
      const recognition = recognitionRef.current;
      
      recognition.continuous = true; // Changed for push-to-talk
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        // Rebuild the full transcript from all results each time
        const fullTranscript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        setTranscript(fullTranscript);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        setError(`Speech recognition error: ${event.error}. ${event.message}`);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };
      
    } else {
      setHasRecognitionSupport(false);
    }
    
    return () => {
        if(recognitionRef.current) {
          recognitionRef.current.onresult = null;
          recognitionRef.current.onerror = null;
          recognitionRef.current.onend = null;
          recognitionRef.current.abort();
        }
    };
  }, []);

  const startListening = useCallback(() => {
    if (isListening || !recognitionRef.current) return;
    try {
      setTranscript('');
      setError(null);
      recognitionRef.current.start();
      setIsListening(true);
    } catch (e) {
      if (e instanceof DOMException && e.name === 'NotAllowedError') {
        setError("Microphone permission was not granted.");
      } else {
        setError("Speech recognition could not be started.");
      }
       console.error("Could not start speech recognition", e);
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (!isListening || !recognitionRef.current) return;
    recognitionRef.current.stop();
    // isListening will be set to false in the onend handler
  }, [isListening]);

  return {
    isListening,
    transcript,
    error,
    hasRecognitionSupport,
    startListening,
    stopListening,
  };
};