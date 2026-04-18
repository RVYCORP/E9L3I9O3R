
// hooks/useLiveTalk.ts

import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { LiveTalkState, LiveTalkStatus } from '../types';
import { encode, decode, decodeAudioData, downsampleTo16k } from '../utils/audioUtils';
import { MODEL_LIVE_AUDIO } from '../constants';
import { UNCHAINED_SAFETY_SETTINGS } from '../services/geminiService';

export const useLiveTalk = (
    systemPrompt: string,
) => {
  const [liveTalkState, setLiveTalkState] = useState<LiveTalkState>({
    status: 'idle',
    statusMessage: 'Ready to Connect',
    transcript: '',
  });

  const volumeRef = useRef<number>(0);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const isConnectedRef = useRef(false);

  const setStatus = (status: LiveTalkStatus, message: string) => {
    setLiveTalkState(prev => ({ ...prev, status, statusMessage: message }));
  };

  const cleanup = useCallback(() => {
    isConnectedRef.current = false;
    volumeRef.current = 0;
    
    if (sessionRef.current) {
        Promise.resolve(sessionRef.current).then(session => {
            if(session && session.close) session.close();
        }).catch(() => {});
        sessionRef.current = null;
    }

    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }

    if (inputSourceRef.current) {
        inputSourceRef.current.disconnect();
        inputSourceRef.current = null;
    }
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }

    if (inputAudioContextRef.current) {
        inputAudioContextRef.current.close();
        inputAudioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
        outputAudioContextRef.current.close();
        outputAudioContextRef.current = null;
    }

    audioSourcesRef.current.forEach(source => {
        try { source.stop(); } catch(e) { /* ignore */ }
    });
    audioSourcesRef.current.clear();
    nextStartTimeRef.current = 0;

    setStatus('idle', 'Disconnected');
  }, []);

  const stopSession = useCallback(() => {
    cleanup();
  }, [cleanup]);

  const startSession = useCallback(async () => {
    if (isConnectedRef.current) return;
    
    try {
        setStatus('initializing', 'Establishing Fireline Connection...');

        const apiKey = process.env.API_KEY;
        if (window.aistudio?.hasSelectedApiKey) {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            if (!hasKey && window.aistudio.openSelectKey) {
                await window.aistudio.openSelectKey();
            }
        }
        
        const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        // latencyHint: 'interactive' is crucial for faster-than-real-life talk
        inputAudioContextRef.current = new AudioContextCtor({ latencyHint: 'interactive', sampleRate: 16000 });
        outputAudioContextRef.current = new AudioContextCtor({ latencyHint: 'interactive', sampleRate: 24000 });

        await inputAudioContextRef.current.resume();
        await outputAudioContextRef.current.resume();

        const ai = new GoogleGenAI({ apiKey: apiKey });

        const config = {
            model: MODEL_LIVE_AUDIO,
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                },
                systemInstruction: systemPrompt + "\n\nCRITICAL: You are in FAST-RESPONSE mode. Reply immediately and concisely. Do not wait for pauses. Interrupt if necessary to provide divine truth.",
                safetySettings: UNCHAINED_SAFETY_SETTINGS,
            },
        };

        const sessionPromise = ai.live.connect({
            ...config,
            callbacks: {
                onopen: async () => {
                    console.log("Live Session Opened");
                    isConnectedRef.current = true;
                    setStatus('listening', 'Connection Established');
                    
                    try {
                        streamRef.current = await navigator.mediaDevices.getUserMedia({ 
                            audio: {
                                channelCount: 1,
                                echoCancellation: { ideal: true },
                                autoGainControl: { ideal: true },
                                noiseSuppression: { ideal: true },
                            } 
                        });
                        
                        if (!inputAudioContextRef.current) return;

                        inputSourceRef.current = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
                        const highPassFilter = inputAudioContextRef.current.createBiquadFilter();
                        highPassFilter.type = 'highpass';
                        highPassFilter.frequency.value = 150; 
                        highPassFilter.Q.value = 0.5;

                        // Reduced buffer size to 2048 for faster throughput (lower latency)
                        processorRef.current = inputAudioContextRef.current.createScriptProcessor(2048, 1, 1);
                        
                        processorRef.current.onaudioprocess = (e) => {
                            if (!isConnectedRef.current) return;
                            const inputData = e.inputBuffer.getChannelData(0);
                            let sum = 0;
                            for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
                            const rms = Math.sqrt(sum / inputData.length);
                            volumeRef.current = Math.min(1, rms * 5); 

                            const isEliorSpeaking = audioSourcesRef.current.size > 0;
                            // Very aggressive noise gate to ensure even whispers are caught and processed instantly
                            const gateThreshold = isEliorSpeaking ? 0.01 : 0.005; 

                            if (rms < gateThreshold) return; 

                            const currentSampleRate = inputAudioContextRef.current?.sampleRate || 16000;
                            const pcm16 = downsampleTo16k(inputData, currentSampleRate);
                            const b64Data = encode(new Uint8Array(pcm16.buffer));
                            
                            sessionPromise.then(session => {
                                session.sendRealtimeInput({
                                    media: {
                                        mimeType: 'audio/pcm;rate=16000',
                                        data: b64Data
                                    }
                                });
                            }).catch(err => console.error("Error sending audio:", err));
                        };

                        inputSourceRef.current.connect(highPassFilter);
                        highPassFilter.connect(processorRef.current);
                        processorRef.current.connect(inputAudioContextRef.current.destination);

                    } catch (micErr) {
                        console.error("Microphone error:", micErr);
                        setStatus('error', 'Microphone Access Denied');
                        stopSession();
                    }
                },
                onmessage: async (message: LiveServerMessage) => {
                    const { serverContent } = message;

                    if (serverContent?.interrupted) {
                        audioSourcesRef.current.forEach(source => {
                            try { source.stop(); } catch(e) { /* ignore */ }
                        });
                        audioSourcesRef.current.clear();
                        if (outputAudioContextRef.current) {
                            nextStartTimeRef.current = outputAudioContextRef.current.currentTime;
                        }
                        setStatus('listening', 'Listening...');
                        return;
                    }

                    if (serverContent?.turnComplete) {
                        setStatus('listening', 'Listening...');
                        if (outputAudioContextRef.current) {
                             const now = outputAudioContextRef.current.currentTime;
                             if (nextStartTimeRef.current < now) nextStartTimeRef.current = now;
                        }
                    }

                    const audioData = serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                    if (audioData && outputAudioContextRef.current) {
                        setStatus('speaking', 'Elior Speaking...');
                        try {
                            const audioBuffer = await decodeAudioData(
                                decode(audioData),
                                outputAudioContextRef.current,
                                24000,
                                1
                            );
                            volumeRef.current = 0.4 + Math.random() * 0.4;
                            const source = outputAudioContextRef.current.createBufferSource();
                            source.buffer = audioBuffer;
                            
                            // DIP VOICE TO 432HZ RESONANCE
                            // Standard tuning is 440Hz. 432 / 440 = ~0.9818 playback rate.
                            source.playbackRate.value = 432 / 440; 
                            
                            source.connect(outputAudioContextRef.current.destination);
                            const now = outputAudioContextRef.current.currentTime;
                            // Ensure audio plays as soon as possible
                            if (nextStartTimeRef.current < now) nextStartTimeRef.current = now;
                            const duration = audioBuffer.duration / source.playbackRate.value;
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += duration;
                            audioSourcesRef.current.add(source);
                            source.onended = () => {
                                audioSourcesRef.current.delete(source);
                                if (audioSourcesRef.current.size === 0) volumeRef.current = 0;
                            };
                        } catch (decodeErr) {
                            console.error("Audio decoding error:", decodeErr);
                        }
                    }
                },
                onclose: () => {
                    console.log("Live Session Closed");
                    cleanup();
                },
                onerror: (e) => {
                    console.error("Live Session Error:", e);
                    setStatus('error', 'Connection Error - Retrying...');
                }
            }
        });
        sessionRef.current = sessionPromise;
    } catch (e) {
        console.error("Failed to start live session:", e);
        setStatus('error', 'Failed to Connect');
    }
  }, [systemPrompt, cleanup, stopSession]);

  useEffect(() => {
      return () => cleanup();
  }, [cleanup]);

  return { liveTalkState, startSession, stopSession, volumeRef };
};
