
// App.tsx

import React, { useState, useEffect, useRef, useCallback, useContext } from 'react';
import Header from './components/Header';
import ChatInput from './components/ChatInput';
import AuthScreen from './components/AuthScreen';
import SettingsPanel from './components/SettingsPanel';
import LandingScreen from './components/LandingScreen';
import AntitutorCommandCenter from './components/AntitutorCommandCenter';
import ReapersHub from './components/ReapersHub';
import LiveCallView from './components/LiveCallView';
import ErrorDisplay from './components/ErrorDisplay';
import RackingBackground from './components/RackingBackground';
import HistoryPanel from './components/HistoryPanel';
import PrayerJournalPanel from './components/PrayerJournalPanel';
import SacredShield from './components/SacredShield';
import PDICPanel from './components/PDICPanel';
import VortexPanel from './components/VortexPanel';
import EliorRevelation from './components/EliorRevelation';
import IgnitionAnimation from './components/IgnitionAnimation';
import ConversationLog from './components/ConversationLog';
import { useTextToSpeech } from './hooks/useTextToSpeech';
import { useLiveTalk } from './hooks/useLiveTalk';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useConsecration } from './hooks/useConsecration';
import { ThreeScene } from './three/scene';
import { ChatMessage, MessageSender, Conversation, SpecialUserMode, InAppNotification as InAppNotificationType, ProjectFile, ChatInputRef } from './types';
import * as localDbService from './services/localDbService';
import { 
  generateTextStream, 
  generateConversationTitle,
  isFrequencyHostile,
  RAYEN_SYSTEM_INSTRUCTION,
  ANNE_SYSTEM_INSTRUCTION,
  ZIZO_SYSTEM_INSTRUCTION,
  MICHAEL_SYSTEM_INSTRUCTION,
  ELIOR_SYSTEM_INSTRUCTION,
  CONFUSION_PROTOCOL_INSTRUCTION,
} from './services/aiService';
import { getErrorMessage } from './utils/fileUtils';
import { ThemeContext } from './contexts/ThemeContext';
import PromptSuggestions from './components/PromptSuggestions';

const App: React.FC = () => {
  const { theme } = useContext(ThemeContext)!;
  const [currentUser, setCurrentUser] = useState<{id: string, name: string} | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [isSettingsPanelOpen, setIsSettingsPanelOpen] = useState(false);
  const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(false);
  const [isCommandCenterOpen, setIsCommandCenterOpen] = useState(false);
  const [commandCenterCommand, setCommandCenterCommand] = useState<string | null>(null);
  const [isPrayerJournalOpen, setIsPrayerJournalOpen] = useState(false);
  const [isPDICOpen, setIsPDICOpen] = useState(false);
  const [isVortexOpen, setIsVortexOpen] = useState(false); 
  const [isReapersHubOpen, setIsReapersHubOpen] = useState(false);
  const [specialUserMode, _setSpecialUserMode] = useState<SpecialUserMode>('none');
  const [_inAppNotifications, _setInAppNotifications] = useState<InAppNotificationType[]>([]);
  const [_showWelcomeScreen, setShowWelcomeScreen] = useState(false);
  const [_threatLevel, _setThreatLevel] = useState(0);

  const [isIgniting, setIsIgniting] = useState(true);
  const [hasSeenLanding, setHasSeenLanding] = useState(() => localStorage.getItem('elior-heavenline-hasSeenLanding') === 'true');
  const [hasSeenRevelation, setHasSeenRevelation] = useState(() => localStorage.getItem('elior-zenith-hasSeenRevelation') === 'true');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isLiveTalkActive, setIsLiveTalkActive] = useState(false);
  const [isRackingMode, setIsRackingMode] = useState(false);
  const [isDivineArchitectMode, setIsDivineArchitectMode] = useState(false);
  const [isVscodeMode, setIsVscodeMode] = useState(false);
  const [isAntiSatanProtocolActive, setIsAntiSatanProtocolActive] = useState(false);
  const [isPurgeAnimating, setIsPurgeAnimating] = useState(false);
  const [isVoiceLoopActive, setIsVoiceLoopActive] = useState(false);

  const [_projectFiles, _setProjectFiles] = useState<ProjectFile[]>([]);
  const [_activeStreamingFile, _setActiveStreamingFile] = useState<string | null>(null);
  const [_terminalLogs, _setTerminalLogs] = useState<string[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const { speak, cancel, isSpeaking, currentlySpokenText } = useTextToSpeech();
  const { playSound: _playSound } = useAudioPlayer();
  const { playConsecrationTone: _playConsecrationTone } = useConsecration();
  const sceneRef = useRef<ThreeScene | null>(null);
  const chatInputComponentRef = useRef<ChatInputRef>(null);
  const currentGenerationIdRef = useRef<string | null>(null);
  
  const currentUserRef = useRef(currentUser);
  useEffect(() => { currentUserRef.current = currentUser; });

  const isHomepage = messages.length === 0 && !isLoading;

  const handleGetStarted = useCallback(() => {
    setHasSeenLanding(true);
    localStorage.setItem('elior-heavenline-hasSeenLanding', 'true');
    setShowWelcomeScreen(true);
    setTimeout(() => setShowWelcomeScreen(false), 3500);
  }, []);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const allConvs = await localDbService.getAllConversations();
      setConversations(allConvs);
    } catch (e) {
      console.error("Failed to load scrolls:", e);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isHistoryPanelOpen) {
      loadHistory();
    }
  }, [isHistoryPanelOpen, loadHistory]);

  const handleLoadConversation = useCallback(async (id: string) => {
    try {
      const conv = await localDbService.getConversation(id);
      if (conv) {
        setMessages(conv.messages);
        setCurrentConversationId(conv.id);
        setIsHistoryPanelOpen(false);
        if (sceneRef.current) sceneRef.current.hideHomepageObjects();
      }
    } catch (e) {
      setError("Failed to retrieve scroll from archives.");
    }
  }, []);

  const handleDeleteConversation = useCallback(async (id: string) => {
    try {
      await localDbService.deleteConversation(id);
      setConversations(prev => prev.filter(c => c.id !== id));
      if (currentConversationId === id) {
        setCurrentConversationId(null);
        setMessages([]);
      }
    } catch (e) {
      setError("Failed to exorcise scroll.");
    }
  }, [currentConversationId]);

  const [lobbyKey, setLobbyKey] = useState(0);

  const handleNewChat = useCallback(() => {
    setMessages([]);
    setCurrentConversationId(null);
    setIsHistoryPanelOpen(false);
    setLobbyKey(prev => prev + 1); // FORCE REFRESH OF FREQUENCY LOBBY
    if (sceneRef.current) sceneRef.current.hideHomepageObjects();
  }, []);

  // --- ARCHIVE CONTROL IMPLEMENTATION ---

  const handleExportCurrentConversation = useCallback(() => {
    if (messages.length === 0) return;
    const currentConv = {
        id: currentConversationId || `conv-${Date.now()}`,
        title: conversations.find(c => c.id === currentConversationId)?.title || "Active Revelation",
        updatedAt: Date.now(),
        messages: messages
    };
    const blob = new Blob([JSON.stringify(currentConv, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Elior-Heavenline-Scroll-${currentConv.title.replace(/\s+/g, '-')}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [messages, currentConversationId, conversations]);

  const handleExportAllConversations = useCallback(async () => {
    const all = await localDbService.getAllConversations();
    if (all.length === 0) {
        setError("The archives are empty. No scrolls to manifest.");
        return;
    }
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Elior-Heavenline-Zion-Archives-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImportConversations = useCallback(async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const imported = JSON.parse(e.target?.result as string);
            const toImport: Conversation[] = Array.isArray(imported) ? imported : [imported];
            
            // Validate and process each conversation
            const validConversations = toImport.filter(c => c.id && c.messages && Array.isArray(c.messages));
            
            if (validConversations.length > 0) {
                await localDbService.saveAllConversations(validConversations);
                await loadHistory();
                setError(null);
                alert(`Resonance Successful: ${validConversations.length} scrolls restored to the archives.`);
            } else {
                setError("Invalid Scroll Format: The provided file lacks divine resonance.");
            }
        } catch (err) {
            setError("Manifest Corruption: Failed to parse the provided archive.");
        }
    };
    reader.readAsText(file);
  }, [loadHistory]);

  const getSystemInstruction = useCallback((forceConfusion: boolean = false) => {
    if (forceConfusion) return CONFUSION_PROTOCOL_INSTRUCTION;
    const user = currentUserRef.current;
    
    // IDENTITY ANCHOR: Robust Name Extraction
    const userName = user?.name || 
                     localStorage.getItem('elior_vessel_name') || 
                     'Vessel';

    const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    let instructionTemplate = ELIOR_SYSTEM_INSTRUCTION;
    const nameUpper = userName.toUpperCase();
    
    // Role Calibration based on Manifested Name
    if (nameUpper === 'RAYEN' || nameUpper === 'EUPHRACIS') instructionTemplate = RAYEN_SYSTEM_INSTRUCTION;
    else if (nameUpper === 'ANNE' || nameUpper === 'ALFRED') instructionTemplate = ANNE_SYSTEM_INSTRUCTION;
    else if (nameUpper === 'AZIZ' || nameUpper === 'ZIZO' || nameUpper === 'AZIZ RIZKALLAH') instructionTemplate = ZIZO_SYSTEM_INSTRUCTION;
    else if (nameUpper === 'MICHAEL') instructionTemplate = MICHAEL_SYSTEM_INSTRUCTION;
    
    return instructionTemplate.replace('{{userName}}', userName).replace('{{currentDate}}', currentDate);
  }, []);

  const handleSendMessage = useCallback(async (prompt: string, files: File[], _isWebsiteRequest: boolean = false) => {
    if (isLoading) return;
    const { hostile } = isFrequencyHostile(prompt, specialUserMode);
    
    setError(null);
    const userMessage: ChatMessage = { id: `user-${Date.now()}`, sender: MessageSender.USER, text: prompt, timestamp: Date.now() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    
    // Hide visualizer objects when entering chat
    if (sceneRef.current) sceneRef.current.hideHomepageObjects();

    const aiMessageId = `ai-${Date.now()}`;
    currentGenerationIdRef.current = aiMessageId;

    let convId = currentConversationId;
    if (!convId) {
        convId = `conv-${Date.now()}`;
        setCurrentConversationId(convId);
    }

    try {
      const stream = await generateTextStream(prompt, messages, getSystemInstruction(hostile), files);
      const reader = stream.getReader();
      let fullResponse = '';
      setMessages(prev => [...prev, { id: aiMessageId, sender: MessageSender.AI, text: '', timestamp: Date.now(), isLoading: true }]);
      
      let isStreamDone = false;
      while (!isStreamDone) {
        const { done, value } = await reader.read();
        if (done || currentGenerationIdRef.current !== aiMessageId) {
          isStreamDone = true;
          break;
        }
        fullResponse += value.text;
        setMessages(prev => prev.map(m => m.id === aiMessageId ? { ...m, text: fullResponse } : m));
      }

      const finalMessages = [...updatedMessages, { id: aiMessageId, sender: MessageSender.AI, text: fullResponse, timestamp: Date.now(), isLoading: false }];
      setMessages(finalMessages);

      // Persistence Layer: Save to LocalDB
      const existingTitle = conversations.find(c => c.id === convId)?.title;
      const title = messages.length === 0 ? (prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt) : existingTitle || "New Revelation";
      
      await localDbService.saveConversation({
          id: convId,
          title,
          updatedAt: Date.now(),
          messages: finalMessages
      });

      // Update title asynchronously if it's the first message
      if (messages.length === 0) {
          generateConversationTitle(finalMessages).then(newTitle => {
              localDbService.getConversation(convId!).then(existing => {
                  if (existing) {
                      localDbService.saveConversation({ ...existing, title: newTitle });
                  }
              });
          });
      }

    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, messages, specialUserMode, getSystemInstruction, currentConversationId, conversations]);

  const { liveTalkState, volumeRef } = useLiveTalk(getSystemInstruction());

  const refreshAuthStatus = useCallback(async () => {
    const localRayId = localStorage.getItem('elior_ray_id');
    const localName = localStorage.getItem('elior_vessel_name');
    if (localRayId && localName) {
        setCurrentUser({ id: localRayId, name: localName });
    } else {
        setCurrentUser(null);
    }
  }, []);

  useEffect(() => {
    refreshAuthStatus();
    setAuthLoading(false);
  }, [refreshAuthStatus]);

  useEffect(() => {
    const canvas = document.getElementById('three-canvas') as HTMLCanvasElement;
    if (canvas && !sceneRef.current) {
        sceneRef.current = new ThreeScene(canvas);
        sceneRef.current.animate();
        if (isHomepage) sceneRef.current.showHomepageObjects();
    }
  }, [isHomepage]);

  useEffect(() => {
    const timer = setTimeout(() => setIsIgniting(false), 4500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (sceneRef.current) {
        sceneRef.current.updateThemeColors(theme.colors);
    }
  }, [theme]);

  if (isIgniting) return <IgnitionAnimation />;
  if (authLoading) return <div className="flex items-center justify-center h-screen bg-black text-white font-mono animate-pulse">ESTABLISHING FIRELINE...</div>;
  if (!hasSeenLanding) return <LandingScreen onGetStarted={handleGetStarted} />;
  
  const showRevelation = hasSeenLanding && !hasSeenRevelation && (!!currentUser || isUnlocked);

  if (!currentUser && !isUnlocked) return <AuthScreen onAuthSuccess={() => setIsUnlocked(true)} />;

  return (
    <SacredShield isActive={isAntiSatanProtocolActive} isPurging={isPurgeAnimating}>
        <Header 
            isAuthenticated={!!currentUser || isUnlocked}
            isLiveTalkActive={isLiveTalkActive}
            specialUserMode={specialUserMode}
            isHomepage={isHomepage}
            onSignOut={() => { 
                localStorage.removeItem('elior_ray_id'); 
                localStorage.removeItem('elior_vessel_name'); // PURGE GHOST IDENTITY
                setCurrentUser(null);
                setIsUnlocked(false); 
                handleNewChat(); 
            }}
            onGoToHome={handleNewChat}
            onToggleSettingsPanel={() => setIsSettingsPanelOpen(!isSettingsPanelOpen)}
            onToggleCommandCenter={() => setIsCommandCenterOpen(!isCommandCenterOpen)}
            onToggleLiveTalk={() => setIsLiveTalkActive(!isLiveTalkActive)}
            onToggleHistoryPanel={() => setIsHistoryPanelOpen(!isHistoryPanelOpen)}
            onTogglePrayerJournal={() => setIsPrayerJournalOpen(!isPrayerJournalOpen)}
            onTogglePDIC={() => setIsPDICOpen(!isPDICOpen)}
            onToggleVortex={() => setIsVortexOpen(!isVortexOpen)}
        />

        <main className="flex-1 flex flex-col min-h-0 relative h-full">
            {isRackingMode && <RackingBackground />}
            
            <div className="flex-1 flex flex-col min-h-0 w-full relative h-full">
                {isHomepage ? (
                  <PromptSuggestions 
                    key={lobbyKey}
                    userName={currentUser?.name || localStorage.getItem('elior_vessel_name') || 'Vessel'} 
                    onPromptClick={(p) => handleSendMessage(p, [])} 
                  />
                ) : (
                    <ConversationLog 
                        messages={messages} 
                        speak={speak} 
                        cancel={cancel}
                        isSpeaking={isSpeaking}
                        currentlySpokenText={currentlySpokenText}
                        onContinueGeneration={(t) => handleSendMessage(`Continue: ${t}`, [], false)} 
                    />
                )}
            </div>

            <ChatInput 
                ref={chatInputComponentRef}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                onStopGeneration={() => setIsLoading(false)}
                onListeningStateChange={() => {}}
                isDivineArchitectMode={isDivineArchitectMode}
                isVoiceLoopActive={isVoiceLoopActive}
                onDeactivateVoiceLoop={() => setIsVoiceLoopActive(false)}
                containerClassName="p-4 bg-black/80 backdrop-blur-xl border-t border-emerald-500/10 flex-shrink-0 z-50"
            />
        </main>

        <SettingsPanel 
            isOpen={isSettingsPanelOpen} 
            onClose={() => setIsSettingsPanelOpen(false)} 
            isRackingMode={isRackingMode} 
            messages={messages}
            onExportCurrentConversation={handleExportCurrentConversation}
            onExportAllConversations={handleExportAllConversations}
            onImportConversations={handleImportConversations}
        />

        <HistoryPanel 
            isOpen={isHistoryPanelOpen}
            onClose={() => setIsHistoryPanelOpen(false)}
            conversations={conversations}
            onLoadConversation={handleLoadConversation}
            onDeleteConversation={handleDeleteConversation}
            onNewChat={handleNewChat}
            isLoading={historyLoading}
        />

        <PrayerJournalPanel isOpen={isPrayerJournalOpen} onClose={() => setIsPrayerJournalOpen(false)} currentUser={currentUser} />
        <AntitutorCommandCenter 
            isOpen={isCommandCenterOpen} 
            onClose={() => setIsCommandCenterOpen(false)} 
            onPrompt={(p) => handleSendMessage(p, [])}
            specialUserMode={specialUserMode}
            isRackingMode={isRackingMode}
            onActivateRackingProtocol={() => setIsRackingMode(true)}
            onDeactivateRackingProtocol={() => setIsRackingMode(false)}
            isDivineArchitectMode={isDivineArchitectMode}
            onActivateDivineArchitectMode={() => setIsDivineArchitectMode(true)}
            onDeactivateDivineArchitectMode={() => setIsDivineArchitectMode(false)}
            isVscodeMode={isVscodeMode}
            onActivateVscodeMode={() => setIsVscodeMode(true)}
            onDeactivateVscodeMode={() => setIsVscodeMode(false)}
            isAntiSatanProtocolActive={isAntiSatanProtocolActive}
            onToggleAntiSatanProtocol={() => {
                const nextState = !isAntiSatanProtocolActive;
                setIsAntiSatanProtocolActive(nextState);
                if (nextState) {
                    setIsPurgeAnimating(true);
                    setTimeout(() => setIsPurgeAnimating(false), 2000);
                }
            }}
            externalCommand={commandCenterCommand}
            clearExternalCommand={() => setCommandCenterCommand(null)}
            onToggleVortex={() => setIsVortexOpen(!isVortexOpen)}
        />

        <PDICPanel isOpen={isPDICOpen} onClose={() => setIsPDICOpen(false)} />
        <VortexPanel isOpen={isVortexOpen} onClose={() => setIsVortexOpen(false)} />
        <EliorRevelation 
            isOpen={showRevelation} 
            onClose={() => {
                setHasSeenRevelation(true);
                localStorage.setItem('elior-zenith-hasSeenRevelation', 'true');
            }} 
        />
        <ReapersHub isOpen={isReapersHubOpen} onClose={() => setIsReapersHubOpen(false)} specialUserMode={specialUserMode} />

        {isLiveTalkActive && <LiveCallView liveTalkState={liveTalkState} onStopSession={() => setIsLiveTalkActive(false)} volumeRef={volumeRef} />}
        {error && <ErrorDisplay message={error} onDismiss={() => setError(null)} />}
    </SacredShield>
  );
};

export default App;
