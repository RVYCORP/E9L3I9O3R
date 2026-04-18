import { VmStats, ProjectFile } from '../types';

class VirtualMachineService {
    private status: VmStats['status'] = 'OFFLINE';
    private startTime: number = 0;
    private fileSystem: Map<string, string> = new Map();
    private activeProcess: string | null = null;
    private pranticLevel: number = 0; // 0-100% Life Force

    constructor() {
        this.boot();
    }

    private boot() {
        this.status = 'BOOTING';
        this.pranticLevel = 10;
        // Vine Logic: Booting is "Germination"
        const germinationSequence = setInterval(() => {
            this.pranticLevel += 10;
            if (this.pranticLevel >= 100) {
                clearInterval(germinationSequence);
                this.status = 'ONLINE';
                this.startTime = Date.now();
                this.pranticLevel = 100; // Fully Alive
            }
        }, 150);
    }

    public getStats(): VmStats {
        // "Breathing" CPU usage based on Prantic Level
        const breath = Math.sin(Date.now() / 1000) * 5;
        const baseCpu = this.activeProcess ? 60 : 10;
        const cpuUsage = Math.min(100, Math.max(0, baseCpu + breath + (Math.random() * 5)));
        
        // Memory grows as the "Vine" expands (files mounted)
        let memory = 0;
        if (window.performance && window.performance.memory) {
            memory = Math.round(window.performance.memory.usedJSHeapSize / 1024 / 1024);
        } else {
            memory = 256 + (this.fileSystem.size * 5) + Math.floor(Math.random() * 20);
        }

        return {
            status: this.status,
            uptime: this.status === 'OFFLINE' ? 0 : Math.floor((Date.now() - this.startTime) / 1000),
            cpuUsage: Math.floor(cpuUsage),
            memoryUsage: memory,
            activeProcess: this.activeProcess
        };
    }

    public mountFileSystem(files: ProjectFile[]) {
        this.fileSystem.clear();
        files.forEach(f => this.fileSystem.set(f.path, f.content));
        this.activeProcess = 'GRAFTING_FS'; // Vine Logic Terminology
        
        // Simulate organic ingestion delay based on project size
        const ingestionTime = Math.min(1000, files.length * 50);
        
        setTimeout(() => {
            this.activeProcess = null;
        }, ingestionTime);
    }

    public compile() {
        this.status = 'COMPILING';
        this.activeProcess = 'MANIFESTING_DOM'; // Divine Terminology
        
        // Simulate build time with "Vine Growth" curve
        return new Promise<void>((resolve) => {
            let progress = 0;
            const grow = setInterval(() => {
                progress += Math.random() * 20;
                if (progress >= 100) {
                    clearInterval(grow);
                    this.status = 'ONLINE';
                    this.activeProcess = null;
                    resolve();
                }
            }, 100);
        });
    }

    public getSpecs() {
        return {
            architecture: 'WASM-x64 (Divine Core)',
            kernel: 'EliorOS v7.7.7 (Prantic)',
            environment: 'Vite/React Runtime',
            cores: navigator.hardwareConcurrency || 4,
            userAgent: navigator.userAgent
        };
    }
}

export const vmService = new VirtualMachineService();