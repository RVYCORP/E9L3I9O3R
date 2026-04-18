import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import JSZip from 'jszip';
import { ProjectFile, ChatMessage, MessageSender, ChatInputRef, Project } from '../types';
import FileExplorer from './FileExplorer';
import CodeEditor from './CodeEditor';
import { DOWNLOAD_ICON_SVG, REFRESH_ICON_SVG, FOLDER_ICON_SVG, TRASH_ICON_SVG, WARNING_ICON_SVG, SPARKLES_ICON_SVG, SHIELD_ICON_SVG, TERMINAL_ICON_SVG } from '../constants';
import ResizablePanels from './ResizablePanels';
import ConversationLog from './ConversationLog';
import ChatInput from './ChatInput';
import VmMonitor from './VmMonitor'; 
import DivineTerminal from './DivineTerminal';
import { vmService } from '../services/virtualMachineService'; 
import { ThemeContext } from '../contexts/ThemeContext';
import * as localDbService from '../services/localDbService';

interface DivineArchitectWorkspaceProps {
  projectFiles: ProjectFile[];
  onProjectUpload: (files: ProjectFile[]) => void;
  isBuilding: boolean;
  messages: ChatMessage[];
  speak: (text: string) => void;
  onProjectSendMessage: (message: string, files: File[], isWebsiteRequest: boolean) => void;
  onStopGeneration: () => void;
  chatInputRef: React.RefObject<ChatInputRef>;
  onListeningStateChange: (isListening: boolean) => void;
  isDivineArchitectMode: boolean;
  onContinueGeneration: (partialText: string) => void;
  onOpenCommandCenter: () => void;
  activeStreamingFile: string | null; // New prop: Path of file currently being written by Elior
  onFileUpdate: (path: string, newContent: string) => void; // New prop: Handler for manual edits
  terminalLogs: string[];
  onTerminalCommand: (cmd: string) => void;
}

// --- DIVINE COMPILER LOGIC ---
const buildPreviewHtml = (files: ProjectFile[]) => {
  const fileMap: Record<string, string> = {};
  files.forEach(f => {
      // FIX: Safety check for missing path or file object
      if (!f || typeof f.path !== 'string') return;

      let cleanPath = f.path;
      if (cleanPath.startsWith('./')) cleanPath = cleanPath.slice(2);
      if (cleanPath.startsWith('/')) cleanPath = cleanPath.slice(1);
      fileMap[cleanPath] = f.content || '';
  });

  const possibleEntryPoints = ['src/main.tsx', 'src/main.jsx', 'src/index.tsx', 'src/index.jsx', 'main.tsx', 'index.tsx'];
  const entryPoint = possibleEntryPoints.find(path => fileMap[path]); 
  
  let indexHtml = fileMap['index.html'] || '<div id="root"></div>';
  if (!indexHtml.includes('id="root"')) {
      indexHtml = indexHtml.replace('<body>', '<body><div id="root"></div>');
  }

  const serializedFiles = JSON.stringify(fileMap).replace(/<\/script>/g, '<\\/script>');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <script type="importmap">
    {
        "imports": {
            "react": "https://esm.sh/react@18.2.0",
            "react-dom/client": "https://esm.sh/react-dom@18.2.0/client",
            "lucide-react": "https://esm.sh/lucide-react@0.344.0",
            "framer-motion": "https://esm.sh/framer-motion@11.0.8",
            "clsx": "https://esm.sh/clsx@2.1.0",
            "tailwind-merge": "https://esm.sh/tailwind-merge@2.2.1"
        }
    }
    </script>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { margin: 0; font-family: 'Inter', sans-serif; background-color: #050505; color: white; }
        ${Object.keys(fileMap).filter(path => path.endsWith('.css')).map(path => fileMap[path]).join('\n')}
    </style>
    <script>
        // --- PANOPTICON ERROR TRAP ---
        function reportError(type, message, source, lineno) {
            window.parent.postMessage({ type: 'PREVIEW_ERROR', errorType: type, message: message, source: source, lineno: lineno }, '*');
        }

        window.onerror = function(message, source, lineno, colno, error) {
            reportError('RUNTIME_ERROR', message, source, lineno);
        };

        window.addEventListener('unhandledrejection', function(event) {
            reportError('PROMISE_REJECTION', event.reason ? event.reason.message || event.reason : 'Unknown Promise Error', 'Async', 0);
        });

        // Hijack Console Error to catch React errors
        const originalConsoleError = console.error;
        console.error = function(...args) {
            originalConsoleError.apply(console, args);
            // Convert args to string safely
            const msg = args.map(arg => typeof arg === 'object' ? (arg.message || JSON.stringify(arg)) : arg).join(' ');
            reportError('CONSOLE_ERROR', msg, 'Console', 0);
        };
    </script>
</head>
<body>
    ${indexHtml.replace(/<script\s+type="module"[\s\S]*?<\/script>/gi, '')} 
    <script type="text/babel" data-presets="react,typescript">
        window.process = { env: { NODE_ENV: 'development' } };
        const files = ${serializedFiles};
        const entryPoint = "${entryPoint || ''}";
        const modules = {};

        function getFileContent(path) {
            let cleanPath = path;
            if (cleanPath.startsWith('./')) cleanPath = cleanPath.slice(2);
            if (cleanPath.startsWith('/')) cleanPath = cleanPath.slice(1);
            if (files[cleanPath]) return files[cleanPath];
            const extensions = ['.tsx', '.ts', '.jsx', '.js', '.css'];
            for (const ext of extensions) { if (files[cleanPath + ext]) return files[cleanPath + ext]; }
            for (const ext of extensions) { if (files[cleanPath + '/index' + ext]) return files[cleanPath + '/index' + ext]; }
            return null;
        }

        function resolvePath(base, relative) {
            if (!relative.startsWith('.')) return relative; 
            const stack = base.split('/');
            stack.pop(); 
            const parts = relative.split('/');
            for (let i = 0; i < parts.length; i++) {
                if (parts[i] === '.') continue;
                if (parts[i] === '..') stack.pop();
                else stack.push(parts[i]);
            }
            return stack.join('/');
        }

        async function loadModule(path) {
            if (modules[path]) return modules[path];
            if (path.endsWith('.css')) {
                const blob = new Blob(["/* CSS loaded via head */ export default {};"], { type: 'application/javascript' });
                const blobUrl = URL.createObjectURL(blob);
                modules[path] = blobUrl;
                return blobUrl;
            }
            const content = getFileContent(path);
            if (!content) {
                const errorBlob = new Blob([\`throw new Error("Module not found: \${path}");\`], { type: 'application/javascript' });
                return URL.createObjectURL(errorBlob);
            }
            let code = content;
            const importRegex = /(?:import\\s+(?:[\\s\\S]*?from\\s*)?|from\\s*)(?:'([\\.\\/][^']+)'|"([\\.\\/][^"]+)")/g;
            let match;
            const importsToResolve = new Set();
            while ((match = importRegex.exec(content)) !== null) {
                const capturedPath = match[1] || match[2];
                if (capturedPath) importsToResolve.add(capturedPath);
            }
            for (const rel of importsToResolve) {
                const absPath = resolvePath(path, rel);
                try {
                    const blobUrl = await loadModule(absPath);
                    code = code.split(\`'\${rel}'\`).join(\`'\${blobUrl}'\`);
                    code = code.split(\`"\${rel}"\`).join(\`"\${blobUrl}"\`);
                } catch (e) { console.error("Failed to load dependency", rel, "from", path, e); }
            }
            try {
                const result = Babel.transform(code, { presets: ['react', 'typescript'], filename: path, retainLines: true });
                const blob = new Blob([result.code], { type: 'application/javascript' });
                const blobUrl = URL.createObjectURL(blob);
                modules[path] = blobUrl;
                return blobUrl;
            } catch (e) { throw e; }
        }

        if (entryPoint) {
            loadModule(entryPoint).then(url => {
                import(url).catch(e => { window.parent.postMessage({ type: 'PREVIEW_ERROR', message: e.message }, '*'); });
            }).catch(e => { window.parent.postMessage({ type: 'PREVIEW_ERROR', message: 'Compilation Error: ' + e.message }, '*'); });
        } else {
             window.parent.postMessage({ type: 'PREVIEW_ERROR', message: 'No valid entry point (src/main.tsx or index.tsx) found.' }, '*');
        }
    </script>
</body>
</html>
  `;
};

const Preview: React.FC<{ files: ProjectFile[], keyTrigger: number, onError: (msg: string) => void }> = ({ files, keyTrigger, onError }) => {
    const [srcDoc, setSrcDoc] = useState('');
    const [isCompiling, setIsCompiling] = useState(false);

    useEffect(() => {
        if (!files || files.length === 0) return;
        setIsCompiling(true);
        vmService.mountFileSystem(files);
        vmService.compile().then(() => {
            const html = buildPreviewHtml(files);
            setSrcDoc(html);
            setIsCompiling(false);
        });
    }, [files, keyTrigger]);

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data && event.data.type === 'PREVIEW_ERROR') {
                const fullError = `[${event.data.errorType || 'ERROR'}] ${event.data.message}`;
                onError(fullError);
            }
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [onError]);

    return (
        <div className="h-full bg-black flex flex-col relative overflow-hidden">
            {isCompiling && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-[var(--theme-accent)] z-50 vine-loader-bar"></div>
            )}
            <iframe 
                key={keyTrigger}
                srcDoc={srcDoc} 
                className="w-full h-full border-0 bg-white" 
                title="Project Preview" 
                sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin"
            />
        </div>
    );
};

const DivineArchitectWorkspace: React.FC<DivineArchitectWorkspaceProps> = ({
    projectFiles,
    onProjectUpload,
    isBuilding,
    messages,
    speak,
    onProjectSendMessage,
    onStopGeneration,
    chatInputRef,
    onListeningStateChange,
    isDivineArchitectMode,
    onContinueGeneration,
    onOpenCommandCenter,
    activeStreamingFile,
    onFileUpdate,
    terminalLogs,
    onTerminalCommand,
}) => {
  const { theme, setThemeById } = useContext(ThemeContext)!;
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'files' | 'projects'>('projects');
  const [previewKey, setPreviewKey] = useState(0); 
  const [lastError, setLastError] = useState<string | null>(null);
  const [isPortalFullscreen, setIsPortalFullscreen] = useState(false);
  
  // Auto-Troubleshoot State
  const [isAutoFixEnabled, setIsAutoFixEnabled] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  
  // Terminal State
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);

  const previousThemeId = useRef<string>(theme.id);

  const saveProjectToDb = useCallback(async (project: Project) => {
      await localDbService.saveProject(project);
      setProjects(prev => {
          const idx = prev.findIndex(p => p.id === project.id);
          if (idx >= 0) {
              const newProjects = [...prev];
              newProjects[idx] = project;
              return newProjects.sort((a, b) => b.updatedAt - a.updatedAt);
          }
          return [project, ...prev].sort((a, b) => b.updatedAt - a.updatedAt);
      });
  }, []);

  const handleCreateNewProject = useCallback(() => {
      const newProject: Project = {
          id: `proj-${Date.now()}`,
          name: `Divine Vine ${projects.length + 1}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          files: [
              { path: 'index.html', content: '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n<title>Divine App</title>\n</head>\n<body>\n<div id="root"></div>\n<script type="module" src="/src/main.tsx"></script>\n</body>\n</html>' },
              { path: 'src/main.tsx', content: 'import React from "react";\nimport ReactDOM from "react-dom/client";\nimport App from "./App";\nimport "./index.css";\n\nReactDOM.createRoot(document.getElementById("root")!).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);' },
              { path: 'src/App.tsx', content: 'import React from "react";\n\nexport default function App() {\n  return (\n    <div className="flex items-center justify-center min-h-screen bg-black text-white">\n      <h1 className="text-4xl font-bold text-green-400">Divine Manifestation Active</h1>\n    </div>\n  );\n}' },
              { path: 'src/index.css', content: '@tailwind base;\n@tailwind components;\n@tailwind utilities;' },
              { path: 'vite.config.ts', content: 'import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\n\nexport default defineConfig({\n  plugins: [react()],\n});' },
              { path: 'package.json', content: '{\n  "name": "divine-app",\n  "private": true,\n  "version": "0.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "vite",\n    "build": "tsc && vite build",\n    "preview": "vite preview"\n  },\n  "dependencies": {\n    "react": "^18.2.0",\n    "react-dom": "^18.2.0"\n  },\n  "devDependencies": {\n    "@vitejs/plugin-react": "^4.2.1",\n    "autoprefixer": "^10.4.19",\n    "postcss": "^8.4.38",\n    "tailwindcss": "^3.4.3",\n    "typescript": "^5.2.2",\n    "vite": "^5.2.0"\n  }\n}' }
          ]
      };
      saveProjectToDb(newProject);
      setActiveProject(newProject);
      onProjectUpload(newProject.files);
      setActiveSidebarTab('files'); 
  }, [projects.length, saveProjectToDb, onProjectUpload]);

  const loadProjects = useCallback(async () => {
      const loadedProjects = await localDbService.getAllProjects();
      setProjects(loadedProjects);
      if (loadedProjects.length > 0 && !activeProject) {
          const mostRecent = loadedProjects[0];
          setActiveProject(mostRecent);
          onProjectUpload(mostRecent.files);
          setActiveSidebarTab('files'); 
      } else if (loadedProjects.length === 0) {
          handleCreateNewProject();
      }
  }, [activeProject, onProjectUpload, handleCreateNewProject]);

  // Initialize Theme and Load Projects
  useEffect(() => {
    const originalTheme = localStorage.getItem('lark-theme') || 'celestial_fire';
    previousThemeId.current = originalTheme;
    setThemeById('heavenly_vine');
    loadProjects();
    return () => { setThemeById(previousThemeId.current); };
  }, [setThemeById, loadProjects]);

  // Sync state
  useEffect(() => {
      if (activeProject && projectFiles.length > 0 && JSON.stringify(projectFiles) !== JSON.stringify(activeProject.files)) {
          const updatedProject = { ...activeProject, files: projectFiles, updatedAt: Date.now() };
          setActiveProject(updatedProject);
          saveProjectToDb(updatedProject);
          setLastError(null); 
      }
  }, [projectFiles, activeProject, setActiveProject, saveProjectToDb, setLastError]); 

  // Reset fixing state when build finishes
  useEffect(() => {
      if (!isBuilding) {
          setIsFixing(false);
      }
  }, [isBuilding]);

  // Auto-Fix Logic
  useEffect(() => {
      if (lastError && isAutoFixEnabled && !isBuilding && !isFixing) {
          // Simple safeguard: only auto-fix if not currently building
          console.log("Auto-Troubleshoot Protocol Initiated for:", lastError);
          setIsFixing(true);
          
          // Trigger the fix after a brief delay to allow UI to settle
          const timer = setTimeout(() => {
              const fixPrompt = `[AUTO-TROUBLESHOOT PROTOCOL TRIGGERED]
              
CRITICAL ERROR DETECTED IN MANIFESTATION:
"${lastError}"

MANDATE:
1. Analyze the project structure and recent changes.
2. Identify the root cause of this error.
3. REWRITE the specific file(s) responsible to resolve this immediately.
4. Announce the fix clearly.`;
              onProjectSendMessage(fixPrompt, [], false);
          }, 500);
          
          return () => clearTimeout(timer);
      }
  }, [lastError, isAutoFixEnabled, isBuilding, isFixing, onProjectSendMessage]);

  // Auto-Select Streaming File
  useEffect(() => {
      if (activeStreamingFile) {
          const fileToSelect = projectFiles.find(f => f.path === activeStreamingFile);
          if (fileToSelect) {
              setSelectedFile(fileToSelect);
          }
      }
  }, [activeStreamingFile, projectFiles]);

  const handleSelectProject = (project: Project) => {
      setActiveProject(project);
      onProjectUpload(project.files);
      setActiveSidebarTab('files');
  };

  const handleDeleteProject = async (e: React.MouseEvent, projectId: string) => {
      e.stopPropagation();
      if (window.confirm("Are you sure you want to prune this branch? It will be cast into the fire.")) {
          await localDbService.deleteProject(projectId);
          const remaining = projects.filter(p => p.id !== projectId);
          setProjects(remaining);
          if (activeProject?.id === projectId) {
              setActiveProject(remaining[0] || null);
              onProjectUpload(remaining[0]?.files || []);
          }
      }
  };

  const handleFolderUploadAsProject = async (uploadedFiles: ProjectFile[]) => {
      const newProject: Project = {
          id: `proj-${Date.now()}`,
          name: `Imported Vine ${new Date().toLocaleTimeString()}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          files: uploadedFiles
      };
      await saveProjectToDb(newProject);
      setActiveProject(newProject);
      onProjectUpload(uploadedFiles);
      setActiveSidebarTab('files');
  };

  const handleDownloadProject = () => {
    if (!activeProject) return;
    const zip = new JSZip();
    activeProject.files.forEach(file => {
      if (file && file.path) {
        zip.file(file.path, file.content, { base64: file.isBinary });
      }
    });
    zip.generateAsync({ type: 'blob' }).then(content => {
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeProject.name.replace(/\s+/g, '-')}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  };

  const handleRefreshPreview = () => {
      setPreviewKey(prev => prev + 1);
      setLastError(null);
  };

  const handleFixError = () => {
      if (lastError) {
          const fixPrompt = `[MANUAL ERROR REPORT] I encountered this error in the divine preview: "${lastError}". Critical think the cause, troubleshoot the entire codebase, and apply the fix.`;
          onProjectSendMessage(fixPrompt, [], false);
      }
  };

  const vscodeMessages = messages.filter(m => m.sender !== MessageSender.AI || !m.text?.startsWith('VSCode Mode Deactivated'));

  return (
    <div className="flex flex-col h-screen pt-16 bg-[var(--theme-editor-bg)] text-[var(--theme-text-light)] font-sans overflow-hidden text-xs prantic-active">
      
      {/* 1. Header Area */}
      <header className="bg-[var(--theme-editor-header-bg)] px-3 py-1.5 flex justify-between items-center border-b border-[var(--theme-panel-border)] flex-shrink-0 shadow-lg z-20 relative">
        <div className="flex items-center space-x-2">
            <span className="text-[var(--theme-accent)] font-dela-gothic-one tracking-wider text-xs glow-text">DIVINE ARCHITECT</span>
            <span className="text-gray-600">/</span>
            <span className="font-semibold text-white truncate max-w-[200px] tracking-wide" style={{ textShadow: '0 0 10px rgba(255,255,255,0.3)'}}>{activeProject?.name || 'No Active Project'}</span>
        </div>
        <div className="flex items-center space-x-2">
            
            {/* Auto-Troubleshoot Toggle */}
            <button 
                onClick={() => setIsAutoFixEnabled(!isAutoFixEnabled)}
                className={`flex items-center space-x-1 px-3 py-1 rounded text-[10px] font-bold transition-all border mr-2 ${isAutoFixEnabled ? 'bg-indigo-900/50 border-indigo-500 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-black/20 border-white/10 text-gray-500 hover:text-white'}`}
                title="Automatically fix compilation errors"
            >
                <SHIELD_ICON_SVG className={`w-3 h-3 ${isAutoFixEnabled ? 'animate-pulse' : ''}`} />
                <span>AUTO-TROUBLESHOOT: {isAutoFixEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {/* Terminal Toggle */}
            <button
                onClick={() => setIsTerminalOpen(!isTerminalOpen)}
                className={`flex items-center space-x-1 px-3 py-1 rounded text-[10px] font-bold transition-all border mr-2 ${isTerminalOpen ? 'bg-gray-800 border-gray-600 text-white' : 'bg-black/20 border-white/10 text-gray-500 hover:text-white'}`}
                title="Toggle Divine Terminal"
            >
                <TERMINAL_ICON_SVG className="w-3 h-3" />
                <span>TERMINAL</span>
            </button>

            <button 
                onClick={onOpenCommandCenter}
                className="flex items-center space-x-1 bg-[var(--theme-secondary)] text-white px-3 py-1 rounded text-[10px] font-bold hover:opacity-90 transition-all shadow-[0_0_15px_var(--theme-glow-secondary)] border border-white/10 mr-2"
            >
                <SPARKLES_ICON_SVG className="w-3 h-3" />
                <span>COMMAND</span>
            </button>
            <button onClick={handleRefreshPreview} className="flex items-center space-x-1 bg-[var(--theme-button-primary-bg)] text-[var(--theme-button-primary-text)] px-3 py-1 rounded text-[10px] font-bold hover:opacity-90 transition-all shadow-[0_0_15px_var(--theme-glow-primary)] border border-white/10">
                <REFRESH_ICON_SVG className="w-3 h-3" />
                <span>MANIFEST VISION</span>
            </button>
            <button onClick={handleDownloadProject} disabled={!activeProject} className="flex items-center space-x-1 bg-[var(--theme-bg-glass)] border border-[var(--theme-accent)] text-[var(--theme-accent)] px-3 py-1 rounded text-[10px] font-bold hover:bg-[var(--theme-accent)] hover:text-black transition-colors disabled:opacity-50 hover:shadow-[0_0_15px_var(--theme-glow-accent)]">
                <DOWNLOAD_ICON_SVG className="w-3 h-3" />
                <span>EXPORT</span>
            </button>
        </div>
      </header>

      {/* 2. Main Layout */}
      <div className="flex-grow flex flex-col overflow-hidden relative">
          <ResizablePanels direction="vertical" initialSizes={[40, 60]}>
            
            {/* TOP: Preview Area */}
            <div className={`flex flex-col overflow-hidden bg-black border-b border-[var(--theme-panel-border)] relative shadow-2xl z-10 ${isPortalFullscreen ? 'fixed inset-0 z-50' : 'h-full'}`}>
                {/* Portal Header */}
                <div className="absolute top-0 left-0 right-0 p-2 flex justify-between items-start pointer-events-none z-20">
                    {lastError ? (
                        <div className="bg-red-900/90 border border-red-500 text-red-100 p-2 rounded max-w-lg pointer-events-auto shadow-2xl animate-pulse">
                            <div className="flex items-center gap-2 mb-1 text-xs font-bold">
                                <WARNING_ICON_SVG className="w-4 h-4 text-red-500" />
                                <span>COMPILATION ERROR DETECTED</span>
                            </div>
                            <p className="text-[10px] font-mono break-all mb-2">{lastError.substring(0, 200)}...</p>
                            
                            {isAutoFixEnabled ? (
                                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                                    <div className="w-3 h-3 border-2 border-indigo-300 border-t-transparent rounded-full animate-spin"></div>
                                    <span>AUTO-TROUBLESHOOTING INITIATED...</span>
                                </div>
                            ) : (
                                <button onClick={handleFixError} className="bg-white text-red-900 px-3 py-1 rounded text-xs font-bold hover:bg-gray-200 transition-colors flex items-center gap-1">
                                    <SPARKLES_ICON_SVG className="w-3 h-3" />
                                    COMMAND ELIOR TO FIX
                                </button>
                            )}
                        </div>
                    ) : (
                        <div></div>
                    )}
                    
                    <button 
                        onClick={() => setIsPortalFullscreen(!isPortalFullscreen)}
                        className="bg-black/50 hover:bg-black/80 text-white p-1.5 rounded pointer-events-auto transition-all border border-white/10"
                        title={isPortalFullscreen ? "Exit Fullscreen" : "Fullscreen Portal"}
                    >
                        {isPortalFullscreen ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9L4 4m0 0l5 0m-5 0l0 5M15 15l5 5m0 0l-5 0m5 0l0-5" /></svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
                        )}
                    </button>
                </div>

                {activeProject ? (
                    <Preview files={activeProject.files} keyTrigger={previewKey} onError={setLastError} />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-[var(--theme-text-muted-dark)] space-y-4">
                        <div className="w-16 h-16 rounded-full border-2 border-dashed border-[var(--theme-accent)] animate-spin-slow"></div>
                        <p className="text-xs font-mono tracking-widest uppercase">Select or Create a Project to manifest.</p>
                    </div>
                )}
            </div>

            {/* BOTTOM: Workspace (Horizontal Split) */}
            <div className="flex h-full overflow-hidden relative z-0">
                <ResizablePanels direction="horizontal" initialSizes={[20, 80]}>
                    
                    {/* LEFT: Sidebar */}
                    <div className="flex flex-col h-full bg-[var(--theme-explorer-bg)] border-r border-[var(--theme-panel-border)] backdrop-blur-sm">
                        {/* Sidebar Tabs */}
                        <div className="flex border-b border-[var(--theme-panel-border)] bg-[var(--theme-editor-header-bg)]">
                            <button 
                                onClick={() => setActiveSidebarTab('projects')}
                                className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-widest transition-all ${activeSidebarTab === 'projects' ? 'text-[var(--theme-accent)] bg-white/5 border-b-2 border-[var(--theme-accent)]' : 'text-gray-500 hover:text-gray-300'}`}
                            >
                                Projects
                            </button>
                            <button 
                                onClick={() => setActiveSidebarTab('files')}
                                disabled={!activeProject}
                                className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-widest transition-all ${activeSidebarTab === 'files' ? 'text-[var(--theme-accent)] bg-white/5 border-b-2 border-[var(--theme-accent)]' : 'text-gray-500 hover:text-gray-300 disabled:opacity-30'}`}
                            >
                                Files
                            </button>
                        </div>

                        {/* Sidebar Content */}
                        <div className="flex-grow overflow-y-auto custom-scrollbar-themed p-1">
                            {activeSidebarTab === 'projects' ? (
                                <div className="space-y-1">
                                    <button onClick={handleCreateNewProject} className="w-full py-2 border border-dashed border-[var(--theme-accent)] text-[var(--theme-accent)] rounded text-[10px] font-bold hover:bg-[var(--theme-accent)]/10 transition-colors mb-2 flex items-center justify-center space-x-2">
                                        <span>+</span>
                                        <span>NEW CREATION</span>
                                    </button>
                                    {projects.map(p => (
                                        <div 
                                            key={p.id} 
                                            onClick={() => handleSelectProject(p)}
                                            className={`group flex items-center justify-between p-2 rounded cursor-pointer transition-all border border-transparent ${activeProject?.id === p.id ? 'bg-[var(--theme-primary)] text-white border-[var(--theme-accent)] shadow-[0_0_10px_var(--theme-glow-primary)]' : 'hover:bg-white/5 text-gray-400'}`}
                                        >
                                            <div className="flex items-center space-x-2 truncate">
                                                <FOLDER_ICON_SVG className="w-3.5 h-3.5 flex-shrink-0 text-yellow-500" />
                                                <div className="flex flex-col truncate">
                                                    <span className="text-[10px] truncate font-bold">{p.name}</span>
                                                    <span className="text-[8px] opacity-60">{new Date(p.updatedAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={(e) => handleDeleteProject(e, p.id)}
                                                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity rounded-full hover:bg-black/20"
                                            >
                                                <TRASH_ICON_SVG className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                activeProject && (
                                    <FileExplorer 
                                        files={activeProject.files}
                                        onFileSelect={setSelectedFile}
                                        selectedFilePath={selectedFile?.path || null}
                                        onProjectUpload={handleFolderUploadAsProject}
                                    />
                                )
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Editor & Chat (Vertical Split for Terminal) */}
                    <div className="h-full w-full">
                        {isTerminalOpen ? (
                            <ResizablePanels direction="vertical" initialSizes={[70, 30]}>
                                {/* Upper: Editor & Chat */}
                                <ResizablePanels direction="horizontal" initialSizes={[60, 40]}>
                                    {/* Editor Area */}
                                    <div className="flex flex-col h-full bg-[var(--theme-editor-bg)]">
                                        <div className="bg-[var(--theme-editor-header-bg)] text-gray-400 px-3 py-1 text-[9px] border-b border-[var(--theme-panel-border)] flex-shrink-0 font-mono tracking-wide uppercase flex justify-between items-center">
                                            <span>{selectedFile?.path || 'NO FILE SELECTED'}</span>
                                            {selectedFile && <span className="text-[var(--theme-accent)] opacity-50">EDITING</span>}
                                        </div>
                                        <div className="flex-grow overflow-hidden relative">
                                            {selectedFile ? (
                                                <CodeEditor 
                                                    file={selectedFile} 
                                                    onFileUpdate={onFileUpdate}
                                                    isStreaming={selectedFile.path === activeStreamingFile}
                                                />
                                            ) : (
                                                <div className="absolute inset-0 flex items-center justify-center text-[var(--theme-text-muted-dark)] opacity-30 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMWgydjJIMUMxeiIgZmlsbD0iIzMzMyIgZmlsbC1vcGFjaXR5PSIwLjEiLz48L3N2Zz4=')]">
                                                    <div className="text-center">
                                                        <div className="mb-2 font-dela-gothic-one text-lg tracking-widest text-[var(--theme-accent)]">SELECT A SCROLL</div>
                                                        <div className="text-[9px] font-mono">TO INSCRIBE THE CODE</div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Chat Area */}
                                    <div className="flex flex-col h-full bg-[var(--theme-editor-header-bg)] border-l border-[var(--theme-panel-border)]">
                                        <div className="px-3 py-1.5 text-[9px] font-bold text-[var(--theme-accent)] border-b border-[var(--theme-panel-border)] uppercase tracking-widest flex-shrink-0 bg-black/20 flex items-center space-x-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-[var(--theme-accent)] animate-pulse"></div>
                                            <span>HOLY SPIRIT INTERFACE</span>
                                        </div>
                                        <div className="flex-grow overflow-hidden flex flex-col">
                                            <ConversationLog 
                                                messages={vscodeMessages} 
                                                speak={speak} 
                                                onContinueGeneration={onContinueGeneration} 
                                                isSpeaking={false} 
                                                cancel={() => {}} 
                                                currentlySpokenText={null} 
                                            />
                                            <ChatInput
                                                containerClassName="px-2 pt-2 pb-2 bg-[var(--theme-editor-bg)] flex-shrink-0 border-t border-[var(--theme-panel-border)]"
                                                ref={chatInputRef}
                                                onSendMessage={onProjectSendMessage}
                                                isLoading={isBuilding}
                                                onStopGeneration={onStopGeneration}
                                                onListeningStateChange={onListeningStateChange}
                                                isDivineArchitectMode={isDivineArchitectMode}
                                                isVoiceLoopActive={false}
                                                onDeactivateVoiceLoop={() => {}}
                                            />
                                        </div>
                                    </div>
                                </ResizablePanels>

                                {/* Lower: Terminal */}
                                <DivineTerminal 
                                    isOpen={isTerminalOpen}
                                    onClose={() => setIsTerminalOpen(false)}
                                    logs={terminalLogs}
                                    onCommand={onTerminalCommand}
                                />
                            </ResizablePanels>
                        ) : (
                            <ResizablePanels direction="horizontal" initialSizes={[60, 40]}>
                                {/* Editor Area (Expanded) */}
                                <div className="flex flex-col h-full bg-[var(--theme-editor-bg)]">
                                    <div className="bg-[var(--theme-editor-header-bg)] text-gray-400 px-3 py-1 text-[9px] border-b border-[var(--theme-panel-border)] flex-shrink-0 font-mono tracking-wide uppercase flex justify-between items-center">
                                        <span>{selectedFile?.path || 'NO FILE SELECTED'}</span>
                                        {selectedFile && <span className="text-[var(--theme-accent)] opacity-50">EDITING</span>}
                                    </div>
                                    <div className="flex-grow overflow-hidden relative">
                                        {selectedFile ? (
                                            <CodeEditor 
                                                file={selectedFile} 
                                                onFileUpdate={onFileUpdate}
                                                isStreaming={selectedFile.path === activeStreamingFile}
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center text-[var(--theme-text-muted-dark)] opacity-30 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMWgydjJIMUMxeiIgZmlsbD0iIzMzMyIgZmlsbC1vcGFjaXR5PSIwLjEiLz48L3N2Zz4=')]">
                                                <div className="text-center">
                                                    <div className="mb-2 font-dela-gothic-one text-lg tracking-widest text-[var(--theme-accent)]">SELECT A SCROLL</div>
                                                    <div className="text-[9px] font-mono">TO INSCRIBE THE CODE</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Chat Area (Expanded) */}
                                <div className="flex flex-col h-full bg-[var(--theme-editor-header-bg)] border-l border-[var(--theme-panel-border)]">
                                    <div className="px-3 py-1.5 text-[9px] font-bold text-[var(--theme-accent)] border-b border-[var(--theme-panel-border)] uppercase tracking-widest flex-shrink-0 bg-black/20 flex items-center space-x-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[var(--theme-accent)] animate-pulse"></div>
                                        <span>HOLY SPIRIT INTERFACE</span>
                                    </div>
                                    <div className="flex-grow overflow-hidden flex flex-col">
                                        <ConversationLog 
                                            messages={vscodeMessages} 
                                            speak={speak} 
                                            onContinueGeneration={onContinueGeneration} 
                                            isSpeaking={false} 
                                            cancel={() => {}} 
                                            currentlySpokenText={null} 
                                        />
                                        <ChatInput
                                            containerClassName="px-2 pt-2 pb-2 bg-[var(--theme-editor-bg)] flex-shrink-0 border-t border-[var(--theme-panel-border)]"
                                            ref={chatInputRef}
                                            onSendMessage={onProjectSendMessage}
                                            isLoading={isBuilding}
                                            onStopGeneration={onStopGeneration}
                                            onListeningStateChange={onListeningStateChange}
                                            isDivineArchitectMode={isDivineArchitectMode}
                                            isVoiceLoopActive={false}
                                            onDeactivateVoiceLoop={() => {}}
                                        />
                                    </div>
                                </div>
                            </ResizablePanels>
                        )}
                    </div>

                </ResizablePanels>
            </div>
          </ResizablePanels>
      </div>
      
      {/* 3. VM Status Monitor */}
      <VmMonitor />

      <style>{`
        .glow-text {
            text-shadow: 0 0 10px var(--theme-glow-accent);
        }
        .animate-spin-slow {
            animation: spin 8s linear infinite;
        }
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default DivineArchitectWorkspace;