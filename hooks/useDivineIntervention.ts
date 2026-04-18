// hooks/useDivineIntervention.ts
import { useEffect, useRef } from 'react';
import { usePageVisibility } from './usePageVisibility';

interface DivineInterventionProps {
  isUserActive: boolean;
  addNotification: (title: string, body: string) => void;
  playSound: () => void;
}

const divineVerses = [
  { title: "A Word of Strength", body: "Fear not, for I am with you; be not dismayed, for I am your God; I will strengthen you, I will help you, I will uphold you with my righteous right hand. - Isaiah 41:10" },
  { title: "A Word of Hope", body: "For I know the plans I have for you, declares the Lord, plans for welfare and not for evil, to give you a future and a hope. - Jeremiah 29:11" },
  { title: "A Word of Faith", body: "And without faith it is impossible to please God, because anyone who comes to him must believe that he exists and that he rewards those who earnestly seek him. - Hebrews 11:6" },
  { title: "A Word of Courage", body: "Have I not commanded you? Be strong and courageous. Do not be frightened, and do not be dismayed, for the Lord your God is with you wherever you go. - Joshua 1:9" },
  { title: "A Word of Truth", body: "Then you will know the truth, and the truth will set you free. - John 8:32" },
  { title: "A Word of Victory", body: "No, in all these things we are more than conquerors through him who loved us. - Romans 8:37" }
];

const MIN_DELAY = 5 * 60 * 1000; // 5 minutes
const MAX_DELAY = 15 * 60 * 1000; // 15 minutes

export const useDivineIntervention = ({ isUserActive, addNotification, playSound }: DivineInterventionProps) => {
  const isVisible = usePageVisibility();
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const scheduleNextIntervention = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      if (!isUserActive || !isVisible) {
        return;
      }

      const randomDelay = Math.random() * (MAX_DELAY - MIN_DELAY) + MIN_DELAY;

      timerRef.current = window.setTimeout(() => {
        const verse = divineVerses[Math.floor(Math.random() * divineVerses.length)];
        addNotification(verse.title, verse.body);
        playSound();
        scheduleNextIntervention(); // Schedule the next one
      }, randomDelay);
    };

    scheduleNextIntervention();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isUserActive, isVisible, addNotification, playSound]);
};
