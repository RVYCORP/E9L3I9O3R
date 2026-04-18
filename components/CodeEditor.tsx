import React, { useState, useEffect, useRef } from 'react';
import { ProjectFile } from '../types';
import { ELIOR_LOGO_SVG, PENCIL_ICON_SVG, CHECK_ICON_SVG } from '../constants';

interface CodeEditorProps {
  file: ProjectFile | null;
  onFileUpdate?: (path: string, newContent: string) => void;
  isStreaming?: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ file, onFileUpdate, isStreaming }) => {
  const [content, setContent] = useState('');
  const [lineNumbers, setLineNumbers] = useState<number[]>([1]);
  const [isSaved, setIsSaved] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (file) {
      setContent(file.content);
      setIsSaved(true);
    } else {
      setContent('');
    }
  }, [file]);

  useEffect(() => {
    const lines = content.split('\n').length;
    setLineNumbers(Array.from({ length: lines }, (_, i) => i + 1));
  }, [content]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    setIsSaved(false);
    if (file && file.path && onFileUpdate) {
        onFileUpdate(file.path, newContent);
        // Debounce simple save effect visual
        setTimeout(() => setIsSaved(true), 1000); 
    }
  };

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Simple Tab handling
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const value = e.currentTarget.value;
      
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      
      setContent(newValue);
      if (file && file.path && onFileUpdate) onFileUpdate(file.path, newValue);
      
      // Move cursor
      setTimeout(() => {
        if (textareaRef.current) {
            textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  if (!file) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[var(--theme-editor-bg)] text-[var(--theme-text-muted-dark)] p-8 select-none">
        <div className="relative filter drop-shadow-[0_0_25px_color-mix(in_srgb,var(--theme-primary)_20%,transparent)]">
            <ELIOR_LOGO_SVG className="w-24 h-24 opacity-20" />
        </div>
        <p className="mt-4 text-lg font-dela-gothic-one tracking-wider text-[var(--theme-accent)]">DIVINE ARCHITECT</p>
        <p className="text-sm opacity-50 font-mono mt-2">Select a scroll to inscribe the code.</p>
      </div>
    );
  }

  const isImage = file.isBinary && file.path && file.path.match(/\.(png|jpe?g|gif|svg|webp)$/i);

  const getMimeType = (path: string) => {
    // FIX: Safety check for path
    if (!path) return 'application/octet-stream';
    const extension = path.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'png': return 'image/png';
      case 'jpg':
      case 'jpeg': return 'image/jpeg';
      case 'gif': return 'image/gif';
      case 'svg': return 'image/svg+xml';
      case 'webp': return 'image/webp';
      default: return 'application/octet-stream';
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--theme-editor-bg)] overflow-hidden relative group">
      {/* File Status Indicator */}
      <div className="absolute top-2 right-4 z-20 flex items-center gap-2 pointer-events-none">
          {isStreaming ? (
              <span className="text-[10px] text-yellow-400 font-bold bg-yellow-900/50 px-2 py-1 rounded border border-yellow-500/50 animate-pulse">
                  MANIFESTING...
              </span>
          ) : !isSaved ? (
              <span className="text-[10px] text-blue-400 font-bold bg-blue-900/50 px-2 py-1 rounded border border-blue-500/50 flex items-center gap-1">
                  <PENCIL_ICON_SVG className="w-3 h-3" /> EDITING
              </span>
          ) : (
              <span className="text-[10px] text-green-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity bg-green-900/50 px-2 py-1 rounded border border-green-500/50 flex items-center gap-1">
                  <CHECK_ICON_SVG className="w-3 h-3" /> SYNCHRONIZED
              </span>
          )}
      </div>

      {isImage ? (
        <div className="flex-1 flex items-center justify-center p-4 overflow-auto bg-[var(--theme-code-bg)]">
          <img
            src={`data:${getMimeType(file.path)};base64,${file.content}`}
            alt={file.path}
            className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
          />
        </div>
      ) : (
        <div className="flex-1 flex relative font-mono text-sm">
            {/* Line Numbers */}
            <div 
                ref={lineNumbersRef}
                className="w-12 bg-[var(--theme-editor-header-bg)] text-[var(--theme-text-muted-dark)] text-right pr-2 pt-4 select-none overflow-hidden border-r border-[var(--theme-panel-border)]"
            >
                {lineNumbers.map(n => (
                    <div key={n} className="leading-6 text-[10px] opacity-50 hover:opacity-100 transition-opacity cursor-pointer">{n}</div>
                ))}
            </div>

            {/* Editor Area */}
            <textarea
                ref={textareaRef}
                value={content}
                onChange={handleChange}
                onScroll={handleScroll}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                className={`flex-1 bg-[var(--theme-code-bg)] text-[var(--theme-code-text)] p-4 pt-4 leading-6 resize-none focus:outline-none custom-scrollbar-code border-none w-full h-full ${isStreaming ? 'animate-pulse-subtle border-l-2 border-l-[var(--theme-accent)]' : ''}`}
                style={{ 
                    whiteSpace: 'pre', 
                    fontFamily: '"Fira Code", "JetBrains Mono", monospace',
                    tabSize: 2
                }}
            />
        </div>
      )}
      <style>{`
        .animate-pulse-subtle { animation: pulse-border 2s infinite; }
        @keyframes pulse-border {
            0%, 100% { border-left-color: var(--theme-accent); background-color: var(--theme-code-bg); }
            50% { border-left-color: transparent; background-color: color-mix(in srgb, var(--theme-code-bg), var(--theme-accent) 5%); }
        }
      `}</style>
    </div>
  );
};

export default CodeEditor;