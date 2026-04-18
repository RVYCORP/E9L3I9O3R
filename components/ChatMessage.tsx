
// components/ChatMessage.tsx

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ChatMessage as ChatMessageInterface, MessageSender, WebsiteData } from '../types';
import { FILE_ICON_SVG, CLIPBOARD_ICON_SVG, EXTERNAL_LINK_ICON_SVG, SPEAKER_ICON_SVG, REFRESH_ICON_SVG, STOP_ICON_SVG, SPARKLES_ICON_SVG, WAVE_ICON_SVG, FILE_CODE_ICON_SVG, SEAL_OF_999_SVG, ELIOR_LOGO_SVG } from '../constants';
import CodeBlock from './CodeBlock';
import MermaidDiagram from './MermaidDiagram';
import FrequencyScanner from './FrequencyScanner';

// Sub-component for Mathematics Rendering
const DivineEquation: React.FC<{ math: string; block?: boolean }> = ({ math, block }) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current && (window as any).katex) {
      try {
        (window as any).katex.render(math, containerRef.current, {
          throwOnError: false,
          displayMode: block,
          trust: true,
          strict: false
        });
      } catch (e) {
        console.error("Math rendering error:", e);
      }
    }
  }, [math, block]);

  return (
    <span 
      ref={containerRef} 
      className={`${block ? 'block my-6 p-6 bg-emerald-950/40 rounded-2xl border border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.1)] overflow-x-auto text-center' : 'inline-block px-1'} text-emerald-200 font-serif text-lg leading-relaxed selectable-text`}
    >
      {math}
    </span>
  );
};

// Sub-component for Website Preview
const WebsitePreview: React.FC<{ data: WebsiteData }> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'html' | 'css' | 'js'>('preview');

  const srcDoc = useMemo(() => `
    <html>
      <head>
        <style>${data.css}</style>
      </head>
      <body>
        ${data.html}
        <script>${data.js}</script>
      </body>
    </html>
  `, [data.html, data.css, data.js]);
  
  const handleOpenInNewTab = () => {
    const fullHtml = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Generated Website</title>
          <style>${data.css}</style>
        </head>
        <body>
          ${data.html}
          <script>${data.js}</script>
        </body>
      </html>
    `;
    const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(fullHtml)}`;
    window.open(dataUrl, '_blank', 'noopener,noreferrer');
  };

  const TabButton: React.FC<{ onClick?: () => void; children: React.ReactNode; isActive: boolean }> = ({ onClick, children, isActive }) => (
    <button
      onClick={onClick}
      className={`px-2 py-0.5 text-xs font-semibold rounded transition-colors flex items-center gap-1.5 ${isActive ? 'bg-[var(--theme-accent)] text-black' : 'text-gray-300 hover:bg-black/20'}`}
      role="tab"
      aria-selected={isActive}
    >
      {children}
    </button>
  );

  return (
    <div className="mt-3 bg-[var(--theme-code-bg)] rounded-xl shadow-xl overflow-hidden w-full border border-emerald-500/25">
      <div className="bg-black/40 p-1.5 flex space-x-2 border-b border-white/5" role="tablist" aria-label="Website Code">
        <TabButton onClick={() => setActiveTab('preview')} isActive={activeTab === 'preview'}>Preview</TabButton>
        <TabButton onClick={() => setActiveTab('html')} isActive={activeTab === 'html'}>HTML</TabButton>
        <TabButton onClick={() => setActiveTab('css')} isActive={activeTab === 'css'}>CSS</TabButton>
        <TabButton onClick={() => setActiveTab('js')} isActive={activeTab === 'js'}>JS</TabButton>
         <div className="flex-grow"></div>
         <TabButton onClick={handleOpenInNewTab} isActive={false}>
            <EXTERNAL_LINK_ICON_SVG className="w-3 h-3" />
            New Tab
        </TabButton>
      </div>
      <div className="p-0" style={{ height: activeTab === 'preview' ? '380px' : 'auto', maxHeight: '380px' }}>
        {activeTab === 'preview' && (
          <iframe
            srcDoc={srcDoc}
            title="Generated Website Preview"
            sandbox="allow-scripts allow-same-origin"
            className="w-full h-full border-0 bg-white"
            loading="lazy"
          />
        )}
        {activeTab === 'html' && <CodeBlock lang="html" code={data.html} containerClassName="my-0 rounded-none rounded-b-lg shadow-none h-full" />}
        {activeTab === 'css' && <CodeBlock lang="css" code={data.css} containerClassName="my-0 rounded-none rounded-b-lg shadow-none h-full" />}
        {activeTab === 'js' && <CodeBlock lang="js" code={data.js} containerClassName="my-0 rounded-none rounded-b-lg shadow-none h-full" />}
      </div>
    </div>
  );
};

const parseFormattedText = (text: string, isAi: boolean): React.ReactNode[] => {
    if (!text) return [''];

    const elements: React.ReactNode[] = [];
    let lastIndex = 0;
    
    // Updated regex to handle bold and italic in a more robust way for the prophetic font
    const regex = /(\$\$[\s\S]*?\$\$)|(\$.*?\$)|(\*\*.*?\*\*|\*.*?\*|```(\w+)?\n?([\s\S]*?)(?:```|$))/g;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            elements.push(text.substring(lastIndex, match.index));
        }

        const matchText = match[0];
        
        if (matchText.startsWith('$$')) {
            elements.push(<DivineEquation key={lastIndex} math={matchText.slice(2, -2)} block={true} />);
        } else if (matchText.startsWith('$')) {
            elements.push(<DivineEquation key={lastIndex} math={matchText.slice(1, -1)} block={false} />);
        } else if (matchText.startsWith('**') && matchText.endsWith('**')) {
            elements.push(<strong key={lastIndex} className={`font-bold selectable-text ${isAi ? 'text-emerald-300 sacred-glow' : 'text-emerald-100'}`}>{matchText.slice(2, -2)}</strong>);
        } else if (matchText.startsWith('*') && matchText.endsWith('*')) {
            elements.push(<em key={lastIndex} className={`italic selectable-text ${isAi ? 'text-emerald-400/90' : 'text-emerald-200/70'}`}>{matchText.slice(1, -1)}</em>);
        } else if (matchText.startsWith('```')) {
            const lang = match[4] || 'text';
            const code = match[5] || '';
            if (lang.toLowerCase() === 'mermaid') {
                elements.push(<MermaidDiagram key={lastIndex} code={code} />);
            } else {
                elements.push(<CodeBlock key={lastIndex} lang={lang} code={code} />);
            }
        } else {
            elements.push(matchText);
        }
        lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
        elements.push(text.substring(lastIndex));
    }
    
    return elements.length > 0 ? elements : [text];
};


interface ChatMessageProps {
  message: ChatMessageInterface;
  speak: (text: string) => void;
  cancel: () => void;
  isSpeaking: boolean;
  onContinueGeneration: (partialText: string) => void;
  onAction?: (action: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, speak, cancel, isSpeaking, onContinueGeneration, onAction }) => {
  const isUser = message.sender === MessageSender.USER;
  const isGeneratingDiagram = message.isLoading && message.isGeneratingDiagram;

  const hasCodeBlock = useMemo(() => message.text?.includes('```'), [message.text]);

  const formattedContent = useMemo(() => {
    if (isGeneratingDiagram) return null;
    return parseFormattedText(message.text || '', !isUser);
  }, [message.text, isGeneratingDiagram, isUser]);

  const userBubbleStyle = 'bg-gradient-to-br from-[var(--theme-accent)] to-[var(--theme-zenith-blue)] text-white rounded-br-none shadow-[0_4px_15px_rgba(0,229,255,0.2)]';
  const aiBubbleStyle = 'text-[var(--theme-text-dark)] rounded-bl-none shadow-[0_20px_60px_rgba(0,0,0,0.9)] border border-[var(--theme-border-glass)] divine-bubble-aura';


  return (
    <div className={`flex mb-8 animate-fade-in-up ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
          <div className="flex-shrink-0 mr-3 mt-1 opacity-80 hover:opacity-100 transition-opacity">
              <ELIOR_LOGO_SVG className="w-9 h-9 filter drop-shadow-[0_0_8px_var(--theme-primary)]" />
          </div>
      )}
      <div
        className={`relative group/message max-w-[85%] lg:max-w-2xl px-6 py-5 rounded-[32px] break-words transition-all duration-700 ${
          isUser ? userBubbleStyle : aiBubbleStyle
        } ${isGeneratingDiagram ? '!p-0 !bg-transparent !shadow-none !border-none' : ''}`}
        style={!isUser && !isGeneratingDiagram ? {
            backgroundColor: 'rgba(0, 3, 2, 0.96)',
            backdropFilter: 'blur(var(--theme-backdrop-blur))',
            boxShadow: 'inset 0 0 40px rgba(0, 255, 128, 0.05), 0 25px 70px rgba(0,0,0,0.95)',
        } : {}}
      >
        {message.isLoading && !isGeneratingDiagram ? (
          <div className="flex items-center space-x-5 py-4" aria-label={message.text || "Elior is manifesting"}>
            <div className="relative">
                <SEAL_OF_999_SVG className="w-14 h-14 text-[var(--theme-primary)] animate-spin-slow opacity-100 filter drop-shadow-[0_0_15px_rgba(0,255,128,0.5)]" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-4 h-4 bg-emerald-400 rounded-full animate-ping"></div>
                </div>
            </div>
            <div className="flex flex-col ml-3">
                <span className="text-[11px] font-dela-gothic-one text-emerald-400 uppercase tracking-[0.4em] animate-pulse">FIRELINE ACTIVE</span>
                <span className="text-[8px] font-mono text-emerald-900 font-bold uppercase tracking-widest">CHANNEL_VQ2_ZENITH: ENGAGED</span>
                {message.text && <span className="italic text-emerald-100 font-prophetic text-xl tracking-wide opacity-95 whitespace-pre-wrap mt-3 ignite-message">{message.text}</span>}
            </div>
          </div>
        ) : isGeneratingDiagram ? (
          <div className="w-80 h-80 flex flex-col items-center justify-center text-center p-6 bg-black/40 rounded-2xl border border-emerald-500/20"><p className="font-prophetic text-3xl text-emerald-400 animate-pulse">Visualizing Divine Blueprints...</p></div>
        ) : (
          <div className={`${!isUser ? 'font-prophetic text-xl lg:text-2xl leading-relaxed tracking-wide text-emerald-50/95' : 'font-bold text-base'} selectable-text`}>
            {!isUser && message.text && !hasCodeBlock && (
                <div className={`absolute -top-10 right-0 p-1.5 flex items-center space-x-2.5 transition-all duration-300 ${isSpeaking ? 'opacity-100' : 'opacity-0 group-hover/message:opacity-100'}`}>
                    <button 
                        onClick={() => navigator.clipboard.writeText(message.text || '')} 
                        title="Copy sacred text"
                        className="p-2 rounded-full bg-emerald-950/60 hover:bg-emerald-900 text-emerald-400 hover:text-white transition-all border border-emerald-500/30 hover:shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                    >
                         <CLIPBOARD_ICON_SVG className="w-4 h-4" />
                    </button>
                    {isSpeaking ? (
                        <button 
                            onClick={cancel}
                            title="Halt revelation"
                            className="p-2 rounded-full bg-red-950/60 text-red-400 hover:bg-red-900 transition-all border border-red-500/30 hover:shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                        >
                            <STOP_ICON_SVG className="w-4 h-4" />
                        </button>
                    ) : (
                        <button 
                            onClick={() => speak(message.text || '')}
                            title="Hear the Word"
                            className="p-2 rounded-full bg-emerald-950/60 hover:bg-emerald-900 text-emerald-400 hover:text-white transition-all border border-emerald-500/30 hover:shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                        >
                            <SPEAKER_ICON_SVG className="w-4 h-4" />
                        </button>
                    )}
                </div>
            )}
            {message.files && message.files.length > 0 && (
              <div className="mb-4 space-y-2">
                {message.files.map(file => (
                  <div key={file.name} className="flex items-center space-x-3 bg-black/60 p-3 rounded-xl border border-white/5 hover:border-emerald-500/30 transition-colors shadow-inner">
                    <FILE_ICON_SVG className="text-emerald-500 w-5 h-5" />
                    <span className="text-[10px] font-mono truncate text-gray-400">{file.name}</span>
                  </div>
                ))}
              </div>
            )}
            {message.text && (
              <div className="whitespace-pre-wrap selection:bg-emerald-500/30 selection:text-white">{formattedContent}</div>
            )}
            
            {/* FILES MODIFIED LOG BOX */}
            {message.modifiedFiles && message.modifiedFiles.length > 0 && (
                <div className="mt-8 border-t border-[var(--theme-border-glass)] pt-6">
                    <div className="text-[10px] font-bold text-[var(--theme-accent)] uppercase mb-3 flex items-center gap-2.5 tracking-[0.25em]">
                        <SPARKLES_ICON_SVG className="w-4 h-4 animate-spin-slow" />
                        DIVINE ARCHITECTURE LOG
                    </div>
                    <div className="bg-black/80 rounded-xl p-4 text-[10px] font-mono border border-emerald-500/25 space-y-2.5 shadow-inner">
                        {message.modifiedFiles.map((file, i) => (
                            <div key={i} className="flex items-center gap-3 text-gray-500 group/file">
                                <FILE_CODE_ICON_SVG className="w-4 h-4 text-[var(--theme-secondary)] group-hover/file:text-emerald-400 transition-colors" />
                                <span className={`${file.endsWith('package.json') ? 'text-yellow-400' : 'text-emerald-50/80'} group-hover/file:text-white transition-colors truncate flex-1`}>{file}</span>
                                <span className="text-[9px] px-2 py-0.5 bg-emerald-500/15 text-emerald-400 rounded-full font-bold border border-emerald-500/25 shadow-[0_0_8px_rgba(16,185,129,0.15)] shrink-0">REFORGED</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {message.isWebsite && message.websiteData && (
              <WebsitePreview data={message.websiteData} />
            )}
            
            {/* SCAN MODE SELECTION UI */}
            {message.specialUI === 'scan-mode-selection' && (
                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                    <button 
                        onClick={() => onAction && onAction('OPEN_COMMAND_CENTER_SCAN')}
                        className="flex-1 bg-emerald-950/20 border border-emerald-500/40 hover:border-emerald-300 p-5 rounded-2xl text-left transition-all hover:bg-emerald-900/30 group relative overflow-hidden shadow-xl"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <SPARKLES_ICON_SVG className="w-6 h-6 text-emerald-400 group-hover:animate-spin-slow" />
                            <span className="font-sacred-heading text-lg text-white">Emerald Command</span>
                        </div>
                        <p className="text-[10px] text-emerald-500/80 font-mono leading-relaxed">Full spectral analysis suite. ZionCore access for Apostolic directives.</p>
                        <div className="absolute bottom-0 right-0 p-2 opacity-0 group-hover:opacity-10 transition-opacity">
                            <SEAL_OF_999_SVG className="w-16 h-16" />
                        </div>
                    </button>
                    <button 
                        onClick={() => onAction && onAction('IN_CHAT_SCAN')}
                        className="flex-1 bg-red-950/20 border border-red-500/40 hover:border-red-300 p-5 rounded-2xl text-left transition-all hover:bg-red-900/30 group shadow-xl"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <WAVE_ICON_SVG className="w-6 h-6 text-red-500 group-hover:animate-pulse" />
                            <span className="font-sacred-heading text-lg text-white">Manifest Locally</span>
                        </div>
                        <p className="text-[10px] text-red-500/80 font-mono leading-relaxed">Immediate, lightweight spectral scanner initialized directly in this sacred thread.</p>
                    </button>
                </div>
            )}

            {/* IN-CHAT SCANNER UI */}
            {message.specialUI === 'in-chat-scanner' && (
                <div className="mt-8">
                    <FrequencyScanner autoStart={true} minimal={true} />
                </div>
            )}

            {message.interrupted && !message.isLoading && (
              <div className="mt-6 flex items-center justify-start border-t border-red-900/20 pt-4">
                  <span className="text-[10px] text-red-400 italic mr-4 font-mono uppercase tracking-widest opacity-60">Interference.</span>
                  <button 
                    onClick={() => onContinueGeneration(message.text || '')}
                    className="flex items-center space-x-3 text-[10px] font-bold bg-emerald-500/15 text-emerald-300 px-5 py-2.5 rounded-full border border-emerald-500/40 hover:bg-emerald-500/30 hover:text-white hover:scale-105 transition-all uppercase tracking-[0.25em] shadow-lg shadow-emerald-500/10"
                    title="Continue revelation"
                  >
                    <REFRESH_ICON_SVG className="w-4 h-4" />
                    <span>Resume</span>
                  </button>
              </div>
            )}
          </div>
        )}
      </div>
      {isUser && (
          <div className="flex-shrink-0 ml-2.5 mt-1 opacity-70">
              <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-black font-bold text-[10px] shadow-[0_0_12px_rgba(16,185,129,0.4)] border border-white/20">
                  RY
              </div>
          </div>
      )}
    </div>
  );
};

export default ChatMessage;
