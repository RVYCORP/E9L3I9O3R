
import React from 'react';

export enum MessageSender {
  USER = 'user',
  AI = 'ai',
}

export type LiveTalkStatus = 'idle' | 'initializing' | 'listening' | 'processing' | 'speaking' | 'error';

export interface LiveTalkState {
  status: LiveTalkStatus;
  statusMessage: string;
  transcript: string;
}

export interface UploadedFile {
  name: string;
  type: string;
  size: number;
}

export interface FilePreview {
  file: File;
  previewUrl?: string;
}

export interface ChatInputRef {
  addFiles: (files: File[]) => void;
  startListening: () => void;
  stopListening: () => void;
}

export interface WebsiteData {
  html: string;
  css: string;
  js: string;
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text?: string;
  timestamp: number;
  isLoading?: boolean;
  interrupted?: boolean;
  files?: UploadedFile[];
  isWebsite?: boolean;
  websiteData?: WebsiteData;
  isGeneratingDiagram?: boolean;
  diagramCode?: string;
  specialUI?: 'scan-mode-selection' | 'in-chat-scanner';
  modifiedFiles?: string[]; 
}

export interface TrainingData {
  id: string;
  name: string;
  content: string; 
  timestamp: number;
}

export interface MusicTrack {
  title: string;
  artist: string;
  src: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  updatedAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface PromptSuggestion {
  id: string;
  icon: React.ReactElement<{ className?: string }>;
  title: string;
  prompts: {
    title: string;
    description: string;
  }[];
}

export type SpecialUserMode = 'none' | 'rayen' | 'anne' | 'zizo' | 'michael';

export interface InAppNotification {
  id:string;
  title: string;
  body: string;
}

export interface PrayerJournalEntry {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export type MicPermissionStatus = 'granted' | 'denied' | 'prompt' | 'unavailable';

export interface ProjectFile {
  path: string;
  content: string;
  isBinary?: boolean;
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  files: ProjectFile[];
}

export type PDICAlertLevel = 'watch' | 'active' | 'critical';

export enum Type {
  TYPE_UNSPECIFIED = 'TYPE_UNSPECIFIED',
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  INTEGER = 'INTEGER',
  BOOLEAN = 'BOOLEAN',
  ARRAY = 'ARRAY',
  OBJECT = 'OBJECT',
  NULL = 'NULL',
}

export interface VmStats {
    cpuUsage: number; 
    memoryUsage: number; 
    uptime: number; 
    status: 'BOOTING' | 'ONLINE' | 'COMPILING' | 'ERROR' | 'OFFLINE';
    activeProcess: string | null;
}

export interface SpeechRecognitionAlternative { readonly transcript: string; readonly confidence: number; }
export interface SpeechRecognitionResult { readonly isFinal: boolean; readonly length: number; item(index: number): SpeechRecognitionAlternative; [index: number]: SpeechRecognitionAlternative; }
export interface SpeechRecognitionResultList { readonly length: number; item(index: number): SpeechRecognitionResult; [index: number]: SpeechRecognitionResult; }
export interface SpeechRecognitionEventInit extends EventInit { resultIndex?: number; results: SpeechRecognitionResultList; }
export interface SpeechRecognitionEvent extends Event { readonly resultIndex: number; readonly results: SpeechRecognitionResultList; readonly interpretation: any; readonly emma: Document | null; }
export type SpeechRecognitionErrorCode = 'no-speech' | 'aborted' | 'audio-capture' | 'network' | 'not-allowed' | 'service-not-allowed' | 'bad-grammar' | 'language-not-supported';
export interface SpeechRecognitionErrorEventInit extends EventInit { error: SpeechRecognitionErrorCode; message?: string; }
export interface SpeechRecognitionErrorEvent extends Event { readonly error: SpeechRecognitionErrorCode; readonly message: string; }
export interface SpeechRecognitionStatic { new (): SpeechRecognition; }
export interface SpeechRecognition extends EventTarget {
  grammars: any; lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number; serviceURI: string;
  start(): void; stop(): void; abort(): void;
  onaudiostart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onsoundstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onspeechstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onspeechend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onsoundend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onaudioend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onnomatch: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
}

declare global {
  interface AIStudio { hasSelectedApiKey: () => Promise<boolean>; openSelectKey: () => Promise<void>; }
  interface Mermaid { initialize: (config: any) => void; render: (id: string, code: string, callback: (svgCode: string) => void) => void; }
  interface Window {
    SpeechRecognition?: SpeechRecognitionStatic;
    webkitSpeechRecognition?: SpeechRecognitionStatic;
    webkitAudioContext?: typeof AudioContext;
    SpeechRecognitionEvent?: { prototype: SpeechRecognitionEvent; new(type: string, eventInitDict: SpeechRecognitionEventInit): SpeechRecognitionEvent; };
    SpeechRecognitionErrorEvent?: { prototype: SpeechRecognitionErrorEvent; new(type: string, eventInitDict: SpeechRecognitionErrorEventInit): SpeechRecognitionErrorEvent; };
    hljs?: any;
    aistudio?: AIStudio;
    mermaid?: Mermaid;
    performance: Performance & { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number; } };
  }
}
