// hooks/useAudioPlayer.ts
import { useCallback } from 'react';
import { INTERFERENCE_SOUND_URI, NOTIFICATION_SOUND_URI } from '../assets';

type SoundType = 'interference' | 'notification';

const soundMap: Record<SoundType, string> = {
  interference: INTERFERENCE_SOUND_URI,
  notification: NOTIFICATION_SOUND_URI,
};

export const useAudioPlayer = () => {
  const playSound = useCallback((type: SoundType) => {
    if (typeof Audio === 'undefined') return;

    // Use a single audio element to prevent overlapping sounds from cutting each other off
    // by creating a new one each time.
    const player = new Audio();
    player.src = soundMap[type];
    player.play().catch(e => {
      // Autoplay restrictions can sometimes prevent sounds. This is acceptable.
      console.warn(`Could not play sound '${type}':`, e);
    });
  }, []);

  return { playSound };
};
