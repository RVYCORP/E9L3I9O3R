
import * as cryptoService from '../utils/cryptoService';

interface SyncBlob {
    conversations: any[];
    prayerJournal: any[];
    projects: any[];
}

/**
 * 🕀 [SYNC SERVICE - THE JERICHO SYNC]
 * 🕀 [STATUS: ACTIVE]
 * Manages the blind synchronization of encrypted data shards.
 */

export const pushToRelay = async (rayId: string, data: SyncBlob) => {
    try {
        const text = JSON.stringify(data);
        const encryptedBlob = await cryptoService.encryptScroll(text, rayId);
        const blindedIndex = await cryptoService.deriveBlindedIndex(rayId);

        const response = await fetch('/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ index: blindedIndex, blob: encryptedBlob })
        });

        if (!response.ok) throw new Error('Relay rejected the transmission.');
        return await response.json();
    } catch (e) {
        console.error('Push failed:', e);
        throw e;
    }
};

export const pullFromRelay = async (rayId: string): Promise<SyncBlob | null> => {
    try {
        const blindedIndex = await cryptoService.deriveBlindedIndex(rayId);
        const response = await fetch(`/api/sync/${blindedIndex}`);

        if (response.status === 404) return null;
        if (!response.ok) throw new Error('Relay transmission failure.');

        const { blob } = await response.json();
        const decryptedText = await cryptoService.decryptScroll(blob, rayId);
        return JSON.parse(decryptedText);
    } catch (e) {
        console.error('Pull failed:', e);
        throw e;
    }
};
