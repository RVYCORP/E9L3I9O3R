import React, { useEffect, useRef, useCallback } from 'react';
import { MicPermissionStatus, SpeechRecognition, SpeechRecognitionEvent, SpeechRecognitionErrorEvent, SpeechRecognitionErrorCode } from '../types';

interface WakeWordListenerProps {
  isEnabled: boolean;
  onWakeWordDetected: () => void;
  onStatusUpdate: (status: string, errorType?: SpeechRecognitionErrorCode | 'not-supported' | 'permission-prompt' | 'permission-denied' | 'restart-failed') => void;
  onPermissionChange: (permission: MicPermissionStatus) => void;
}

const WAKE_WORDS = ["hey elior", "hi elior", "okay elior", "hey eleanor"]; // Common mispronunciation

const WakeWordListener: React.FC<WakeWordListenerProps> = ({
  isEnabled,
  onWakeWordDetected,
  onStatusUpdate,
  onPermissionChange,
}) => {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const permissionCheckedRef = useRef(false);
  const lastErrorRef = useRef<SpeechRecognitionErrorCode | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const safeOnStatusUpdate: WakeWordListenerProps['onStatusUpdate'] = useCallback((status, errorType) => {
    if (isMountedRef.current) {
      onStatusUpdate(status, errorType);
    }
  }, [onStatusUpdate]);

  const safeOnPermissionChange: WakeWordListenerProps['onPermissionChange'] = useCallback((permission) => {
    if (isMountedRef.current) {
      onPermissionChange(permission);
    }
  }, [onPermissionChange]);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null; // Set to null before calling methods to prevent race conditions in onend
      
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      rec.onstart = null;
      try {
        rec.abort(); // Use abort for immediate stop
      } catch (e) {
        console.warn("Error aborting recognition:", e);
      }
      safeOnStatusUpdate('Stopped listening.');
    }
  }, [safeOnStatusUpdate]);

  const startRecognition = useCallback(async () => {
    if (!isMountedRef.current || !isEnabled) return;

    if (recognitionRef.current) {
        safeOnStatusUpdate('Already attempting to listen or listening.');
        return;
    }

    if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      safeOnStatusUpdate('Speech recognition not supported in this browser.', 'not-supported');
      safeOnPermissionChange('unavailable');
      return;
    }
    lastErrorRef.current = null;

    try {
      let currentPermission: MicPermissionStatus = 'prompt';
      if (navigator.permissions) {
        const permStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        currentPermission = permStatus.state as MicPermissionStatus;
        safeOnPermissionChange(currentPermission);

        if (currentPermission === 'denied') {
          safeOnStatusUpdate('Microphone permission denied. Enable in browser settings.', 'permission-denied');
          return;
        }
        
        if (currentPermission === 'prompt' && !permissionCheckedRef.current) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            const newStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
            currentPermission = newStatus.state as MicPermissionStatus;
            safeOnPermissionChange(currentPermission);
            if (currentPermission !== 'granted') {
                 safeOnStatusUpdate('Microphone permission not granted after prompt.', 'permission-prompt');
                 return;
            }
          } catch (permError) {
             console.error('Error requesting microphone permission:', permError);
             currentPermission = 'denied'; 
             safeOnPermissionChange('denied');
             safeOnStatusUpdate('Microphone permission not granted or dismissed.', 'permission-denied');
             return;
          }
        }
        permissionCheckedRef.current = true;
      } else { 
         try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            currentPermission = 'granted';
            safeOnPermissionChange('granted'); 
         } catch (e) {
            currentPermission = 'denied'; 
            safeOnPermissionChange('denied');
            safeOnStatusUpdate('Microphone permission required.', 'permission-denied');
            return;
         }
      }
      
      if(currentPermission !== 'granted') {
        // If currentPermission is not 'granted' here, it implies it's 'prompt'
        // (as 'denied' states should have returned, and it's not 'unavailable' which also returns).
        // The previous 'if (currentPermission === 'denied')' was redundant.
        safeOnStatusUpdate('Microphone permission not granted.', 'permission-prompt');
        return;
      }


      const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognitionAPI) {
        safeOnStatusUpdate('Speech recognition not supported (API missing).', 'not-supported');
        safeOnPermissionChange('unavailable');
        return;
      }
      
      const localRecognition = new SpeechRecognitionAPI();
      recognitionRef.current = localRecognition; 

      localRecognition.continuous = true;
      localRecognition.interimResults = true;
      localRecognition.lang = 'en-US';

      localRecognition.onstart = () => {
        if (!isMountedRef.current || recognitionRef.current !== localRecognition) return;
        safeOnStatusUpdate('Listening for "Hey Elior"...');
      };
      
      localRecognition.onresult = (event: SpeechRecognitionEvent) => {
        if (!isMountedRef.current || recognitionRef.current !== localRecognition) return;
        const transcript = Array.from(event.results)
            .map(result => result[0])
            .map(result => result.transcript)
            .join('')
            .toLowerCase();
        
        if (WAKE_WORDS.some(phrase => transcript.includes(phrase))) {
          safeOnStatusUpdate(`Wake word detected! ("${transcript.trim()}")`);
          onWakeWordDetected();
        }
      };

      localRecognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (!isMountedRef.current || recognitionRef.current !== localRecognition) return;
        lastErrorRef.current = event.error;
        let errorMsg = `Speech recognition error: ${event.error}`;
        const errorType: Parameters<WakeWordListenerProps['onStatusUpdate']>[1] = event.error;

        if (event.error === 'no-speech') {
          errorMsg = 'No speech detected.';
        } else if (event.error === 'audio-capture') {
          errorMsg = 'Audio capture error. Ensure microphone is working.';
          safeOnPermissionChange('denied');
        } else if (event.error === 'not-allowed') {
          errorMsg = 'Microphone access not allowed. Please grant permission.';
          safeOnPermissionChange('denied');
        }
        safeOnStatusUpdate(errorMsg, errorType);
      };

      localRecognition.onend = () => {
        if (!isMountedRef.current || recognitionRef.current !== localRecognition) {
            return;
        }

        if (isEnabled && lastErrorRef.current !== 'not-allowed' && lastErrorRef.current !== 'audio-capture') {
          safeOnStatusUpdate('Listener ended, attempting restart...');
          setTimeout(() => {
            if (isMountedRef.current && isEnabled && recognitionRef.current === localRecognition) {
              try {
                localRecognition.start();
              } catch (e) {
                 console.warn("Could not restart recognition from onend:", e);
                 if (recognitionRef.current === localRecognition) recognitionRef.current = null; 
                 safeOnStatusUpdate('Could not restart listener.', 'restart-failed');
              }
            } else if (isMountedRef.current && isEnabled && recognitionRef.current === null) {
                startRecognition();
            }
          }, 250); 
        } else {
            if (lastErrorRef.current) {
                safeOnStatusUpdate(`Listener stopped due to error: ${lastErrorRef.current}.`);
            } else {
                safeOnStatusUpdate('Listener stopped normally.');
            }
            if (recognitionRef.current === localRecognition) recognitionRef.current = null;
        }
      };
      
      try {
          localRecognition.start();
      } catch (e) {
          console.error("Error starting recognition initially:", e);
          if (e instanceof DOMException && e.name === 'NotAllowedError') {
            safeOnStatusUpdate('Failed to start listener: Permission not allowed.', 'not-allowed');
            safeOnPermissionChange('denied');
          } else {
            safeOnStatusUpdate('Failed to start listener.', 'not-supported');
          }
          if (recognitionRef.current === localRecognition) recognitionRef.current = null;
      }

    } catch (e) {
      console.error("Error in startRecognition setup:", e);
      safeOnStatusUpdate('Failed to initialize speech recognition.', 'not-supported');
      safeOnPermissionChange('unavailable');
      if (recognitionRef.current) stopRecognition(); 
    }
  }, [isEnabled, safeOnPermissionChange, safeOnStatusUpdate, onWakeWordDetected, stopRecognition]);

  useEffect(() => {
    isMountedRef.current = true;
    if (isEnabled) {
      // permissionCheckedRef.current = false; // Reset for potential re-prompt is removed as it's set correctly within startRecognition
      startRecognition();
    } else {
      stopRecognition();
    }
    return () => {
      isMountedRef.current = false;
      stopRecognition();
    };
  }, [isEnabled, startRecognition, stopRecognition]);

  return null;
};

export default WakeWordListener;