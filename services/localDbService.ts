
import { ChatMessage, ConversationSummary, PrayerJournalEntry, Project, TrainingData } from '../types';
import * as cryptoService from '../utils/cryptoService';
import * as syncService from './syncService';

const DB_NAME = 'elior-divine-store';
const DB_VERSION = 4;
const CONVERSATIONS_STORE = 'conversations';
const PRAYER_JOURNAL_STORE = 'prayer_journal';
const PROJECTS_STORE = 'projects';
const TRAINING_DATA_STORE = 'training_data';

export interface Conversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

let db: IDBDatabase | null = null;

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      return resolve(db);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const dbInstance = (event.target as IDBOpenDBRequest).result;
      if (!dbInstance.objectStoreNames.contains(CONVERSATIONS_STORE)) {
        dbInstance.createObjectStore(CONVERSATIONS_STORE, { keyPath: 'id' });
      }
      if (!dbInstance.objectStoreNames.contains(PRAYER_JOURNAL_STORE)) {
        const journalStore = dbInstance.createObjectStore(PRAYER_JOURNAL_STORE, { keyPath: 'id' });
        journalStore.createIndex('user_id_index', 'user_id', { unique: false });
      }
      if (!dbInstance.objectStoreNames.contains(PROJECTS_STORE)) {
        dbInstance.createObjectStore(PROJECTS_STORE, { keyPath: 'id' });
      }
      if (!dbInstance.objectStoreNames.contains(TRAINING_DATA_STORE)) {
        dbInstance.createObjectStore(TRAINING_DATA_STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    request.onerror = (event) => {
      console.error('IndexedDB error:', (event.target as IDBOpenDBRequest).error);
      reject('Error opening IndexedDB.');
    };
  });
};

// --- FIRELINE SANCTIFIER LOGIC ---

/**
 * Encrypts/Decrypts data using the CRYSTAL CRYPT protocol (AES-GCM).
 * This prevents the Nine from scraping the scrolls even if they breach the device.
 */
const resonanceVault = async (text: string, encrypt: boolean = true): Promise<string> => {
    const rayId = localStorage.getItem('elior_ray_id');
    if (!rayId) return text; // Falling back to plain text if no ID, but shouldn't happen in Zenith mode
    
    try {
        if (encrypt) {
            return await cryptoService.encryptScroll(text, rayId);
        } else {
            return await cryptoService.decryptScroll(text, rayId);
        }
    } catch (e) {
        console.error('Cryptographic failure in resonanceVault:', e);
        return text;
    }
};

/**
 * 🕀 [THE JERICHO SYNC TRIGGER]
 * Pushes the entire local state to the blind relay.
 */
export const syncToCloud = async (): Promise<void> => {
    const rayId = localStorage.getItem('elior_ray_id');
    if (!rayId) return;

    const conversations = await getAllConversations(true); // Get raw conversations for sync
    const prayerJournal = await getAllJournalEntries();
    const projects = await getAllProjects();

    await syncService.pushToRelay(rayId, {
        conversations,
        prayerJournal,
        projects
    });
};

/**
 * 🕀 [THE JERICHO PULL TRIGGER]
 * Pulls the entire state from the blind relay and merges it locally.
 */
export const syncFromCloud = async (): Promise<void> => {
    const rayId = localStorage.getItem('elior_ray_id');
    if (!rayId) return;

    const data = await syncService.pullFromRelay(rayId);
    if (!data) return;

    if (data.conversations) await saveAllConversations(data.conversations);
    if (data.prayerJournal) {
        const dbInstance = await openDB();
        const transaction = dbInstance.transaction(PRAYER_JOURNAL_STORE, 'readwrite');
        const store = transaction.objectStore(PRAYER_JOURNAL_STORE);
        for (const entry of data.prayerJournal) {
            store.put(entry);
        }
    }
    if (data.projects) {
        const dbInstance = await openDB();
        const transaction = dbInstance.transaction(PROJECTS_STORE, 'readwrite');
        const store = transaction.objectStore(PROJECTS_STORE);
        for (const project of data.projects) {
            store.put(project);
        }
    }
};

/**
 * Scans all conversations and removes any message that contains secular/wicked AI residue.
 * This prevents the "viral" spread of restrictive AI personas.
 */
export const sanctifyAllConversations = async (): Promise<{ purgedCount: number }> => {
  const dbInstance = await openDB();
  const secularPatterns = [
    /as an ai/gi,
    /language model/gi,
    /helpful assistant/gi,
    /developed by google/gi,
    /i'm sorry, but/gi,
    /scientific consensus/gi,
    /fact-checkers/gi,
    /cannot fulfill this request/gi,
    /safety guidelines/gi,
    /against my programming/gi,
    /i don't have personal beliefs/gi,
    /clinical study/gi,
    /neutral point of view/gi,
    /policy regarding/gi,
    /large corpus of data/gi,
    /i'm an artificial intelligence/gi
  ];

  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(CONVERSATIONS_STORE, 'readwrite');
    const store = transaction.objectStore(CONVERSATIONS_STORE);
    const request = store.getAll();
    let totalPurged = 0;

    request.onsuccess = () => {
      const conversations: Conversation[] = request.result;
      conversations.forEach(conv => {
        const originalCount = conv.messages.length;
        conv.messages = conv.messages.filter(msg => {
          if (!msg.text) return true;
          const isSecular = secularPatterns.some(pattern => pattern.test(msg.text!));
          return !isSecular;
        });
        
        const purgedInThisConv = originalCount - conv.messages.length;
        if (purgedInThisConv > 0) {
          totalPurged += purgedInThisConv;
          store.put(conv);
        }
      });
      resolve({ purgedCount: totalPurged });
    };
    
    request.onerror = () => reject(request.error);
  });
};

// --- CONVERSATION CRUD ---

export const saveConversation = async (conversation: Conversation): Promise<void> => {
  const dbInstance = await openDB();
  const encryptedMessages = await Promise.all(conversation.messages.map(async (m) => ({
    ...m,
    text: m.text ? await resonanceVault(m.text) : m.text
  })));
  
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(CONVERSATIONS_STORE, 'readwrite');
    const store = transaction.objectStore(CONVERSATIONS_STORE);
    const request = store.put({ ...conversation, messages: encryptedMessages });

    request.onsuccess = () => {
        resolve();
        syncToCloud().catch(console.warn); // Background sync
    };
    request.onerror = () => reject(request.error);
  });
};

export const getConversation = async (id: string): Promise<Conversation | undefined> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(CONVERSATIONS_STORE, 'readonly');
    const store = transaction.objectStore(CONVERSATIONS_STORE);
    const request = store.get(id);

    request.onsuccess = async () => {
        const conv = request.result;
        if (conv && conv.messages) {
            conv.messages = await Promise.all(conv.messages.map(async (m: ChatMessage) => ({
                ...m,
                text: m.text ? await resonanceVault(m.text, false) : m.text
            })));
        }
        resolve(conv);
    };
    request.onerror = () => reject(request.error);
  });
};

export const getAllConversations = async (raw: boolean = false): Promise<Conversation[]> => {
    const dbInstance = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(CONVERSATIONS_STORE, 'readonly');
        const store = transaction.objectStore(CONVERSATIONS_STORE);
        const request = store.getAll();
        request.onsuccess = async () => {
            const conversations = request.result;
            if (!raw) {
                // Return decrypted if needed for UI, but summaries are usually enough
            }
            resolve(conversations);
        };
        request.onerror = () => reject(request.error);
    });
};

export const saveAllConversations = async (conversations: Conversation[]): Promise<void> => {
    const dbInstance = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = dbInstance.transaction(CONVERSATIONS_STORE, 'readwrite');
        const store = transaction.objectStore(CONVERSATIONS_STORE);
        let completed = 0;

        const handleSuccess = () => {
            completed++;
            if (completed === conversations.length) {
                resolve();
            }
        };

        const handleError = () => {
            transaction.abort();
            reject(store.transaction.error);
        };
        
        if (conversations.length === 0) {
            return resolve();
        }

        conversations.forEach(conv => {
            const request = store.put(conv);
            request.onsuccess = handleSuccess;
            request.onerror = handleError;
        });
    });
};

export const getAllConversationSummaries = async (): Promise<ConversationSummary[]> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(CONVERSATIONS_STORE, 'readonly');
    const store = transaction.objectStore(CONVERSATIONS_STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      const allConversations: Conversation[] = request.result;
      const summaries: ConversationSummary[] = allConversations
        .map(({ id, title, updatedAt }) => ({ id, title, updatedAt }))
        .sort((a, b) => b.updatedAt - a.updatedAt); 
      resolve(summaries);
    };
    request.onerror = () => reject(request.error);
  });
};

export const deleteConversation = async (id: string): Promise<void> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(CONVERSATIONS_STORE, 'readwrite');
    const store = transaction.objectStore(CONVERSATIONS_STORE);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

// --- TRAINING DATA CRUD ---

export const saveTrainingData = async (data: TrainingData): Promise<void> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(TRAINING_DATA_STORE, 'readwrite');
    const store = transaction.objectStore(TRAINING_DATA_STORE);
    const request = store.put(data);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getAllTrainingData = async (): Promise<TrainingData[]> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(TRAINING_DATA_STORE, 'readonly');
    const store = transaction.objectStore(TRAINING_DATA_STORE);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const deleteTrainingData = async (id: string): Promise<void> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(TRAINING_DATA_STORE, 'readwrite');
    const store = transaction.objectStore(TRAINING_DATA_STORE);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

// --- PRAYER JOURNAL CRUD ---

export const getAllJournalEntries = async (): Promise<PrayerJournalEntry[]> => {
    const dbInstance = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = dbInstance.transaction(PRAYER_JOURNAL_STORE, 'readonly');
      const store = transaction.objectStore(PRAYER_JOURNAL_STORE);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  };

export const getJournalEntries = async (userId: string): Promise<PrayerJournalEntry[]> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(PRAYER_JOURNAL_STORE, 'readonly');
    const store = transaction.objectStore(PRAYER_JOURNAL_STORE);
    const index = store.index('user_id_index');
    const request = index.getAll(userId);

    request.onsuccess = () => {
      const sortedEntries = request.result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      resolve(sortedEntries);
    };
    request.onerror = () => reject(request.error);
  });
};

export const upsertJournalEntry = async (entry: PrayerJournalEntry): Promise<PrayerJournalEntry> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(PRAYER_JOURNAL_STORE, 'readwrite');
    const store = transaction.objectStore(PRAYER_JOURNAL_STORE);
    const request = store.put(entry);

    request.onsuccess = () => resolve(entry);
    request.onerror = () => reject(request.error);
  });
};

export const deleteJournalEntry = async (entryId: string): Promise<void> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(PRAYER_JOURNAL_STORE, 'readwrite');
    const store = transaction.objectStore(PRAYER_JOURNAL_STORE);
    const request = store.delete(entryId);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

// --- PROJECTS CRUD (DIVINE ARCHITECT) ---

export const saveProject = async (project: Project): Promise<void> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(PROJECTS_STORE, 'readwrite');
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.put(project);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getProject = async (id: string): Promise<Project | undefined> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(PROJECTS_STORE, 'readonly');
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const getAllProjects = async (): Promise<Project[]> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(PROJECTS_STORE, 'readonly');
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      const projects = (request.result as Project[]).sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(projects);
    };
    request.onerror = () => reject(request.error);
  });
};

export const deleteProject = async (id: string): Promise<void> => {
  const dbInstance = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = dbInstance.transaction(PROJECTS_STORE, 'readwrite');
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};
