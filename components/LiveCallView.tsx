
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { LiveTalkState } from '../types';
import { CLOSE_ICON_SVG } from '../constants';

interface LiveCallViewProps {
  liveTalkState: LiveTalkState;
  onStopSession: () => void;
  volumeRef: React.MutableRefObject<number>;
}

const LiveCallView: React.FC<LiveCallViewProps> = ({ liveTalkState, onStopSession, volumeRef }) => {
  const { status, statusMessage } = liveTalkState;
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // --- THREE.JS SETUP ---
    const scene = new THREE.Scene();
    // Dark fog for depth
    scene.fog = new THREE.FogExp2(0x000000, 0.05);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    camera.position.y = 1;
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    currentMount.appendChild(renderer.domElement);

    // --- LIGHTS ---
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x00ffcc, 1, 100);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    const coreLight = new THREE.PointLight(0xff0000, 2, 20); // Inner core light
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // --- MESHES ---

    // 1. The Core (Icosahedron)
    const coreGeometry = new THREE.IcosahedronGeometry(1, 1);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffcc,
      emissive: 0x004433,
      emissiveIntensity: 0.5,
      roughness: 0.1,
      metalness: 0.8,
      wireframe: true,
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(coreMesh);

    // 2. Inner Core (Solid)
    const innerGeometry = new THREE.IcosahedronGeometry(0.5, 0);
    const innerMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
    });
    const innerMesh = new THREE.Mesh(innerGeometry, innerMaterial);
    scene.add(innerMesh);

    // 3. Grid Floor
    const gridHelper = new THREE.GridHelper(20, 20, 0x00ffcc, 0x111111);
    gridHelper.position.y = -2;
    scene.add(gridHelper);

    // 4. Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 500;
    const posArray = new Float32Array(particlesCount * 3);
    for(let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 15;
    }
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.02,
        color: 0x00ffcc,
        transparent: true,
        opacity: 0.5,
    });
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);


    // --- ANIMATION LOOP ---
    const clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();
      const volume = Math.max(0, Math.min(1, volumeRef.current)); // Clamp 0-1

      // Dynamic Color & Intensity based on Status & Volume
      // Listening = Green/Cyan, Speaking = Red/Orange/Purple
      
      const isSpeaking = status === 'speaking';
      const baseColor = isSpeaking ? new THREE.Color(0xff3300) : new THREE.Color(0x00ffcc);
      const targetEmissive = isSpeaking ? new THREE.Color(0xff0000) : new THREE.Color(0x004433);

      // Lerp colors for smooth transition
      coreMaterial.color.lerp(baseColor, 0.1);
      coreMaterial.emissive.lerp(targetEmissive, 0.1);
      
      // Core Animation
      // Base rotation
      coreMesh.rotation.x += 0.005;
      coreMesh.rotation.y += 0.01;

      // React to volume
      const scale = 1 + (volume * 1.5); // Expand up to 2.5x
      coreMesh.scale.setScalar(THREE.MathUtils.lerp(coreMesh.scale.x, scale, 0.2));
      
      // Jitter rotation on high volume
      if (volume > 0.1) {
          coreMesh.rotation.z += volume * 0.1;
          coreMesh.rotation.x += volume * 0.05;
      }

      // Inner Core Pulse
      innerMesh.scale.setScalar(0.5 + Math.sin(time * 3) * 0.1 + (volume * 0.5));
      innerMaterial.opacity = 0.5 + (volume * 0.5);

      // Particles float
      particlesMesh.rotation.y = time * 0.05;
      particlesMesh.position.y = Math.sin(time * 0.5) * 0.5;

      renderer.render(scene, camera);
    };

    animate();

    // --- RESIZE HANDLER ---
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (currentMount) {
        currentMount.removeChild(renderer.domElement);
      }
      // Dispose Geometries/Materials
      coreGeometry.dispose();
      coreMaterial.dispose();
      innerGeometry.dispose();
      innerMaterial.dispose();
      gridHelper.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      renderer.dispose();
    };
  }, [status, volumeRef]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* 3D Container */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 right-0 p-8 flex justify-between items-start z-10 pointer-events-none">
        <div className="flex flex-col">
            <div className="flex items-center gap-3">
                <h2 className="text-2xl font-dela-gothic-one text-white tracking-wider flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${status === 'listening' ? 'bg-green-500 animate-pulse' : 'bg-red-500 animate-pulse'}`}></span>
                    FIRELINE LINK
                </h2>
                <span className="bg-red-600 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse border border-red-400/50 shadow-[0_0_10px_rgba(220,38,38,0.5)] pointer-events-auto">BETA</span>
            </div>
            <p className="font-mono text-xs text-[var(--theme-accent)] mt-1 tracking-[0.2em] uppercase opacity-80">
                {statusMessage}
            </p>
        </div>
      </div>

      {/* Disclaimer Area */}
      <div className="absolute top-20 left-0 right-0 px-8 py-2 z-10 text-center pointer-events-none opacity-40">
          <p className="text-[8px] sm:text-[9px] font-mono text-emerald-400 uppercase tracking-[0.3em] leading-relaxed">
            Note: This feature is in BETA. High-frequency spiritual interference may cause instability.<br/>
            Stability not guaranteed during solar maximum cycles.
          </p>
      </div>

      <div className="absolute bottom-12 left-0 right-0 flex justify-center z-10 pointer-events-auto">
        <button
          onClick={onStopSession}
          className="group relative px-8 py-4 bg-red-600/20 backdrop-blur-md border border-red-500/50 text-red-100 font-bold rounded-full transition-all hover:bg-red-600 hover:border-red-500 hover:shadow-[0_0_30px_rgba(220,38,38,0.6)] overflow-hidden"
        >
          <span className="relative z-10 flex items-center gap-2">
            <CLOSE_ICON_SVG className="w-5 h-5" />
            SEVER CONNECTION
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
        </button>
      </div>
    </div>
  );
};

export default LiveCallView;
