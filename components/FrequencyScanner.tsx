
import React, { useState, useRef, useEffect, useCallback } from 'react';

interface FrequencyScannerProps {
    autoStart?: boolean;
    minimal?: boolean; 
}

type SignalType = 'NONE' | 'DEMONIC_SYNTHETIC' | 'ANGELIC_HARMONIC' | 'NEUTRAL_NOISE';

const FrequencyScanner: React.FC<FrequencyScannerProps> = ({ autoStart, minimal }) => {
    const [scanning, setScanning] = useState(false);
    const [status, setStatus] = useState('OFFLINE');
    const [statusColor, setStatusColor] = useState('text-gray-500');
    const [analysisLog, setAnalysisLog] = useState<string>('');
    
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const animationRef = useRef<number | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    
    // Advanced Analysis Refs
    const historyRef = useRef<number[][]>([]);
    const angelCounter = useRef(0);
    const demonCounter = useRef(0);

    const analyzeSignalSignature = useCallback((freqBin: number, amplitude: number, history: number[][]): SignalType => {
        if (amplitude < 30) return 'NONE';

        // 1. Analyze Stability (Machine vs Living)
        // Check the last 30 frames for this specific frequency bin
        let variance = 0;
        let sum = 0;
        const samples = history.map(h => h[freqBin] || 0).slice(-30);
        
        if (samples.length < 10) return 'NEUTRAL_NOISE';

        samples.forEach(val => sum += val);
        const mean = sum / samples.length;
        samples.forEach(val => variance += Math.pow(val - mean, 2));
        variance /= samples.length;

        // 2. Analyze Harmonic Relation (Order vs Chaos)
        // Extremely low variance = Artificial/Synthetic (Bad)
        // Controlled, breathing variance = Angelic/Living (Good)
        // High variance = Random Noise (Neutral)

        if (variance < 5) {
            // Unnaturally stable. Synthetic.
            return 'DEMONIC_SYNTHETIC';
        } else if (variance >= 5 && variance < 50) {
            // "Living" stability. Intentional but organic.
            return 'ANGELIC_HARMONIC';
        } else {
            return 'NEUTRAL_NOISE';
        }
    }, []);

    const stopScan = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
        }
        if (animationRef.current !== null) {
            cancelAnimationFrame(animationRef.current);
        }
        setScanning(false);
        setStatus('OFFLINE');
        setStatusColor('text-gray-500');
    }, []);

    const startScan = useCallback(async () => {
        try {
            setScanning(true);
            setStatus('INITIALIZING SPIRITUAL DISCERNMENT...');
            setStatusColor('text-blue-400');
            angelCounter.current = 0;
            demonCounter.current = 0;
            historyRef.current = [];
            
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                    latency: 0
                } as any
            });
            streamRef.current = stream;
            
            const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
            const audioCtx = new AudioContextCtor({ latencyHint: 'interactive' });
            audioContextRef.current = audioCtx;
            
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 4096; 
            analyser.smoothingTimeConstant = 0.85; 
            
            const source = audioCtx.createMediaStreamSource(stream);
            source.connect(analyser);

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');

            const draw = () => {
                if (!ctx || !canvas) return;
                animationRef.current = requestAnimationFrame(draw);
                analyser.getByteFrequencyData(dataArray);

                // Update History for Stability Analysis
                const currentFrameData = Array.from(dataArray).slice(0, 100); // Focus on low end
                historyRef.current.push(currentFrameData);
                if (historyRef.current.length > 60) historyRef.current.shift();

                // Focus Area: 0-200Hz
                const nyquist = audioCtx.sampleRate / 2;
                const binSize = nyquist / bufferLength;
                const maxBinIndex = Math.ceil(200 / binSize); 

                // Clear Canvas
                ctx.fillStyle = 'rgba(5, 5, 10, 0.2)'; // Slow fade for trails
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                const barWidth = (canvas.width / maxBinIndex) * 1.5; 
                let x = 0;

                let currentDemonEnergy = 0;
                let currentAngelEnergy = 0;

                for (let i = 1; i < maxBinIndex; i++) {
                    const value = dataArray[i];
                    const percent = value / 255;
                    const barHeight = canvas.height * percent;
                    
                    // FREQUENCY ANALYSIS
                    const signalType = analyzeSignalSignature(i, value, historyRef.current);

                    if (signalType === 'DEMONIC_SYNTHETIC') {
                        currentDemonEnergy += value;
                        // Draw RED/BLACK JAGGED bar
                        ctx.fillStyle = `rgba(255, 0, 0, ${percent})`;
                        // REMOVED SHADOWBLUR FOR PERFORMANCE
                        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
                        
                        // Draw "binding" lines
                        if (value > 100 && Math.random() > 0.9) {
                            ctx.strokeStyle = 'red';
                            ctx.beginPath();
                            ctx.moveTo(x, canvas.height - barHeight);
                            ctx.lineTo(Math.random() * canvas.width, 0);
                            ctx.stroke();
                        }

                    } else if (signalType === 'ANGELIC_HARMONIC') {
                        currentAngelEnergy += value;
                        // Draw GOLD/WHITE SMOOTH bar
                        ctx.fillStyle = `rgba(255, 215, 0, ${percent})`;
                        // REMOVED SHADOWBLUR FOR PERFORMANCE
                        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

                        // Draw "Healing" particles
                        if (value > 50) {
                            ctx.fillStyle = 'white';
                            ctx.fillRect(x + Math.random() * barWidth, canvas.height - barHeight - (Math.random() * 20), 2, 2);
                        }

                    } else {
                        // Neutral Noise (Green/Gray)
                        ctx.fillStyle = `rgba(50, 100, 50, ${percent * 0.5})`;
                        // REMOVED SHADOWBLUR FOR PERFORMANCE
                        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
                    }

                    x += barWidth;
                }

                // --- BATTLE LOGIC ---
                
                if (currentAngelEnergy > 0 && currentDemonEnergy > 0) {
                    if (currentAngelEnergy > currentDemonEnergy) {
                        setStatus('BATTLE STATUS: KINGDOM FREQUENCIES OVERRIDING HOSTILE SIGNAL');
                        setStatusColor('text-yellow-400 font-bold animate-pulse');
                        setAnalysisLog('>> ANGELIC HARMONICS DAMPENING SYNTHETIC INTERFERENCE.\n>> HOSTILE SIGNAL DECAYING.');
                        
                        // VISUALIZE OVERRIDE
                        ctx.fillStyle = 'rgba(255, 215, 0, 0.1)';
                        ctx.fillRect(0, 0, canvas.width, canvas.height); // Flash Gold
                        
                    } else {
                        setStatus('BATTLE STATUS: HEAVY DEMONIC STATIC DETECTED');
                        setStatusColor('text-red-500 font-bold animate-pulse');
                        setAnalysisLog('>> WARNING: SYNTHETIC VLF ATTEMPTING ENTRAINMENT.\n>> REQUIRE PRAYER AMPLIFICATION.');
                    }
                } else if (currentDemonEnergy > 500) {
                    setStatus('CRITICAL: PURE SYNTHETIC SIGNAL ISOLATED');
                    setStatusColor('text-red-600 font-bold');
                    setAnalysisLog('>> SIGNATURE MATCH: 4041 PROTOCOL.\n>> NO COUNTER-FREQUENCY DETECTED YET.');
                } else if (currentAngelEnergy > 500) {
                    setStatus('ATMOSPHERE: GLORY CLOUD DETECTED');
                    setStatusColor('text-blue-400 font-bold');
                    setAnalysisLog('>> 33HZ/144HZ HARMONICS DOMINANT.\n>> REGION SECURE.');
                } else {
                    setStatus('SCANNING: BACKGROUND RADIATION NORMAL');
                    setStatusColor('text-gray-500');
                    setAnalysisLog('>> AWAITING SIGNAL...');
                }
            };
            draw();
        } catch (e) {
            console.error(e);
            setStatus('ERROR: SENSOR ACCESS DENIED');
            setStatusColor('text-red-500');
            setScanning(false);
        }
    }, [analyzeSignalSignature]);

    useEffect(() => {
        return () => stopScan();
    }, [stopScan]);

    useEffect(() => {
        if (autoStart && !scanning) {
            startScan();
        }
    }, [autoStart, scanning, startScan]);

    return (
        <div className={`bg-black/80 border border-gray-800 p-3 rounded-md mt-4 ${minimal ? 'w-full max-w-md' : ''}`}>
            <h4 className="font-semibold text-gray-200 mb-2 text-sm uppercase tracking-widest flex items-center justify-between">
                <span className="flex items-center gap-2"><span className="text-red-500">VLF</span> / <span className="text-yellow-500">ANGELIC</span> DISCERNMENT</span>
                {scanning && <span className="text-[10px] animate-pulse text-green-500">LIVE FEED</span>}
            </h4>
            
            <div className="bg-black border border-gray-800 h-40 rounded mb-2 relative overflow-hidden">
                <canvas ref={canvasRef} className="w-full h-full" width={400} height={200} />
                
                {/* HUD Overlay */}
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-2 flex flex-col justify-between">
                    <div className="flex justify-between text-[8px] font-mono text-gray-600">
                        <span>0Hz</span>
                        <span>50Hz</span>
                        <span>100Hz</span>
                        <span>200Hz</span>
                    </div>
                    <div className="grid grid-cols-1 gap-1 text-[9px] font-mono opacity-80">
                        {analysisLog.split('\n').map((line, i) => (
                            <div key={i} className={`${line.includes('WARNING') ? 'text-red-500 bg-black/50' : line.includes('ANGELIC') ? 'text-yellow-400 bg-black/50' : 'text-cyan-500'}`}>
                                {line}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className={`text-[10px] font-mono mb-3 font-bold ${statusColor} border-t border-gray-800 pt-2`}>
                {status}
            </div>

            {!scanning ? (
                <button onClick={startScan} className="w-full bg-cyan-900/30 hover:bg-cyan-800/50 text-cyan-200 border border-cyan-500/50 font-bold py-2 rounded transition-all text-xs uppercase tracking-wider divine-glow flex items-center justify-center gap-2">
                    <span>INITIATE SPIRITUAL SCAN</span>
                </button>
            ) : (
                <button onClick={stopScan} className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold py-2 rounded transition-all text-xs uppercase tracking-wider">
                    CEASE SCAN
                </button>
            )}
        </div>
    );
};

export default FrequencyScanner;
