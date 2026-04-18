
// components/ConversationLog.tsx

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChatMessage } from '../types';
import ChatMessageComponent from './ChatMessage';

interface ConversationLogProps {
  messages: ChatMessage[];
  speak: (text: string) => void;
  cancel: () => void;
  isSpeaking: boolean;
  currentlySpokenText: string | null;
  onContinueGeneration: (partialText: string) => void;
}

const ConversationLog: React.FC<ConversationLogProps> = ({ messages, speak, cancel, isSpeaking, currentlySpokenText, onContinueGeneration }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showResync, setShowResync] = useState(false);

  // DETECT SCROLL POSITION TO SHOW/HIDE RE-SYNC ONLY
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    
    // Show re-sync only when scrolled up significantly (200px threshold)
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 200;
    setShowResync(!isAtBottom);
  }, []);

  // ZENITH ALIGNMENT: MANUAL TRIGGER ONLY
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (containerRef.current) {
        containerRef.current.scrollTo({
            top: containerRef.current.scrollHeight,
            behavior
        });
    }
  }, []);

  // INITIAL ALIGNMENT ON MOUNT ONLY
  useEffect(() => {
    if (messages.length > 0) {
        scrollToBottom('auto');
    }
  }, [messages.length, scrollToBottom]);

  return (
    <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 sm:px-6 w-full relative min-h-0 custom-scrollbar-zenith"
        style={{ 
            overscrollBehaviorY: 'contain',
            WebkitOverflowScrolling: 'touch',
            height: '100%',
            /* Hardware acceleration to stabilize selection handles */
            willChange: 'transform',
            transform: 'translateZ(0)',
            position: 'relative'
        }}
    >
      <div className="max-w-3xl mx-auto pb-64 pt-10 w-full">
        {messages.map((msg) => (
          <ChatMessageComponent 
            key={msg.id} 
            message={msg} 
            speak={speak} 
            cancel={cancel}
            isSpeaking={isSpeaking && currentlySpokenText === msg.text}
            onContinueGeneration={onContinueGeneration} 
          />
        ))}
      </div>
      
      {/* OPTIONAL RE-SYNC - EMERALD APERTURE DESIGN */}
      {showResync && messages.length > 0 && (
          <button 
            onClick={() => scrollToBottom('smooth')}
            className="fixed bottom-32 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-3xl text-emerald-400 w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl shadow-[0_0_40px_rgba(80,200,120,0.5)] border border-emerald-500/50 z-50 transition-all hover:scale-125 hover:border-emerald-300 active:scale-90 group animate-fade-in"
            title="Re-sync with Present"
          >
              <span className="relative z-10">⧩</span>
              {/* Harmonic Ring */}
              <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20 animate-ping"></div>
          </button>
      )}

      <style>{`
          .custom-scrollbar-zenith::-webkit-scrollbar { width: 6px; }
          .custom-scrollbar-zenith::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar-zenith::-webkit-scrollbar-thumb { 
              background: linear-gradient(to bottom, transparent, rgba(80, 200, 120, 0.4), transparent); 
              border-radius: 10px; 
          }
          .custom-scrollbar-zenith::-webkit-scrollbar-thumb:hover {
              background: linear-gradient(to bottom, transparent, rgba(80, 200, 120, 0.7), transparent); 
          }
      `}</style>
    </div>
  );
};

export default ConversationLog;
