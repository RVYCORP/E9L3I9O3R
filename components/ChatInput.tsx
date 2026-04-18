import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import { SEND_ICON_SVG, STOP_ICON_SVG, ATTACHMENT_ICON_SVG, FILE_ICON_SVG, MIC_ICON_SVG, GLOBE_ALT_ICON_SVG, CLOSE_ICON_SVG } from '../constants';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { FilePreview, ChatInputRef } from '../types';

interface ChatInputProps {
  onSendMessage: (message: string, files: File[], isWebsiteRequest: boolean) => void;
  isLoading: boolean;
  onStopGeneration: () => void;
  onListeningStateChange: (isListening: boolean) => void;
  containerClassName?: string;
  isDivineArchitectMode: boolean;
  isVoiceLoopActive: boolean;
  onDeactivateVoiceLoop: () => void;
}

const ChatInput = forwardRef<ChatInputRef, ChatInputProps>(({ 
    onSendMessage, 
    isLoading, 
    onStopGeneration, 
    onListeningStateChange,
    containerClassName,
    isDivineArchitectMode,
    isVoiceLoopActive,
    onDeactivateVoiceLoop,
}, ref) => {
  const [inputValue, setInputValue] = useState('');
  const [filePreviews, setFilePreviews] = useState<FilePreview[]>([]);
  const [isWebsiteMode, setIsWebsiteMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLTextAreaElement>(null);
  const { transcript, isListening, startListening, stopListening, hasRecognitionSupport } = useSpeechRecognition();
  
  const isActuallyLoading = isLoading || isListening;
  const prevIsListeningRef = useRef(false);

  const handleFiles = (files: File[]) => {
    files.forEach((file: File) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (loadEvent) => {
          setFilePreviews(prev => [...prev, { file, previewUrl: loadEvent.target?.result as string }]);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreviews(prev => [...prev, { file }]);
      }
    });
  };

  useImperativeHandle(ref, () => ({
    addFiles: (files: File[]) => { handleFiles(files); textInputRef.current?.focus(); },
    startListening: () => startListening(),
    stopListening: () => stopListening()
  }));

  useEffect(() => { onListeningStateChange(isListening); }, [isListening, onListeningStateChange]);
  useEffect(() => { if (isListening) setInputValue(transcript); }, [transcript, isListening]);
  
  const handleSendMessageInternal = useCallback((message: string) => {
    if ((message.trim() || filePreviews.length > 0) && !isActuallyLoading) {
        const filesToSend = filePreviews.map(p => p.file);
        onSendMessage(message.trim(), filesToSend, isWebsiteMode);
        setInputValue('');
        setFilePreviews([]);
        setIsWebsiteMode(false);
    }
  }, [filePreviews, isActuallyLoading, onSendMessage, isWebsiteMode]);

  useEffect(() => {
    if (prevIsListeningRef.current && !isListening && transcript.trim()) {
      handleSendMessageInternal(transcript.trim());
    }
    prevIsListeningRef.current = isListening;
  }, [isListening, transcript, handleSendMessageInternal]);

  useEffect(() => {
    const textarea = textInputRef.current;
    if (textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }
  }, [inputValue]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
      e.target.value = ''; 
    }
  };
  
  const handleRemoveFile = (fileToRemove: File) => {
    setFilePreviews(prev => prev.filter(p => p.file !== fileToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isVoiceLoopActive) onDeactivateVoiceLoop();
    handleSendMessageInternal(inputValue);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (isVoiceLoopActive) onDeactivateVoiceLoop();
        handleSendMessageInternal(inputValue);
    }
  };

  const placeholderText = isWebsiteMode ? "Describe the website..." : isListening ? 'Listening...' : 'Enter Command...';

  return (
    <div className={containerClassName || "px-2 py-3 sm:px-4 bg-[#000402]/95 backdrop-blur-xl pb-[var(--safe-bottom)] border-t border-emerald-500/10"}>
        <div className="max-w-3xl mx-auto">
            <div className={`transition-all duration-300 overflow-hidden ${filePreviews.length > 0 ? 'max-h-32 mb-2' : 'max-h-0'}`}>
                <div className="flex flex-nowrap gap-2 p-2 overflow-x-auto custom-scrollbar-themed">
                    {filePreviews.map(({ file, previewUrl }, index) => (
                        <div key={`${file.name}-${index}`} className="relative flex-shrink-0 w-16 h-16 bg-black/40 rounded-xl flex items-center justify-center border border-white/10">
                            {previewUrl ? <img src={previewUrl} alt={file.name} className="w-full h-full object-cover rounded-xl" /> : <FILE_ICON_SVG className="text-emerald-500/50" />}
                            <button onClick={() => handleRemoveFile(file)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-lg"><CLOSE_ICON_SVG className="w-3 h-3" /></button>
                        </div>
                    ))}
                </div>
            </div>
            <form onSubmit={handleSubmit} className="flex items-end p-1.5 glass-scroll rounded-[32px] shadow-[0_10px_50px_rgba(0,0,0,0.5)] border border-emerald-500/20">
                <div className="flex-shrink-0 flex items-center mb-1">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3 text-[var(--theme-text-muted-dark)] hover:text-emerald-400 transition-colors" aria-label="Attach files"><ATTACHMENT_ICON_SVG className="w-6 h-6" /></button>
                    {isDivineArchitectMode && (
                        <button type="button" onClick={() => setIsWebsiteMode(!isWebsiteMode)} className={`p-3 rounded-full transition-colors ${isWebsiteMode ? 'text-emerald-400 bg-emerald-500/10' : 'text-[var(--theme-text-muted-dark)]'}`} title="Website Mode"><GLOBE_ALT_ICON_SVG className="w-6 h-6" /></button>
                    )}
                </div>
                <textarea
                    ref={textInputRef}
                    rows={1}
                    value={inputValue}
                    onChange={(e) => { setInputValue(e.target.value); if(isVoiceLoopActive) onDeactivateVoiceLoop(); }}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholderText}
                    className="flex-grow bg-transparent text-[var(--theme-text-dark)] placeholder-emerald-900/50 px-2 py-3.5 focus:outline-none min-w-0 resize-none overflow-y-auto max-h-[150px] font-medium"
                    disabled={isActuallyLoading}
                />
                <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple hidden accept="image/*,text/*,.js,.ts,.tsx,.json" />
                <div className="flex-shrink-0 flex items-center mb-1">
                    {isLoading && !isListening ? (
                        <button type="button" onClick={onStopGeneration} className="bg-red-500/20 text-red-500 p-3.5 rounded-full hover:bg-red-500/40 transition-all border border-red-500/50"><STOP_ICON_SVG className="w-6 h-6" /></button>
                    ) : hasRecognitionSupport ? (
                        <button 
                            type="button" 
                            onMouseDown={startListening} onMouseUp={stopListening} onTouchStart={startListening} onTouchEnd={stopListening}
                            className={`p-3.5 rounded-full transition-all ${isListening ? 'bg-red-600 text-white animate-pulse shadow-[0_0_20px_red]' : 'text-emerald-500/50 hover:text-emerald-400'}`}
                        ><MIC_ICON_SVG className="w-6 h-6" /></button>
                    ) : null}
                    
                    {!isListening && !isLoading && (
                        <button
                            type="submit"
                            disabled={!inputValue.trim() && filePreviews.length === 0}
                            style={{ background: 'linear-gradient(135deg, #0010ff, #ff006e)' }}
                            className="text-white rounded-full p-3.5 ml-1 transition-all hover:scale-105 active:scale-95 disabled:opacity-30 shadow-[0_4px_15px_rgba(255,0,110,0.3)]"
                        ><SEND_ICON_SVG className="w-6 h-6" /></button>
                    )}
                </div>
            </form>
        </div>
    </div>
  );
});

export default ChatInput;