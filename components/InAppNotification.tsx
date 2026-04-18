import React, { useState, useEffect } from 'react';
import { InAppNotification as InAppNotificationType } from '../types';
import { BELL_ICON_SVG, CLOSE_ICON_SVG } from '../constants';

interface InAppNotificationProps {
  notification: InAppNotificationType;
  onDismiss: () => void;
}

const InAppNotification: React.FC<InAppNotificationProps> = ({ notification, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animate in
    setIsVisible(true);
    
    // Set timer to animate out and then dismiss
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 5000); // Wait 5 seconds

    const dismissTimer = setTimeout(() => {
        onDismiss();
    }, 5500); // Dismiss after fade out animation

    return () => {
        clearTimeout(timer);
        clearTimeout(dismissTimer);
    }
  }, [notification, onDismiss]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => onDismiss(), 500);
  };

  return (
    <div
      className={`shadow-2xl rounded-xl p-4 flex items-start space-x-4 transition-all duration-500 ease-in-out transform ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}`}
      role="alert"
      aria-live="assertive"
      style={{
        backgroundColor: 'var(--theme-bg-glass-light)',
        backdropFilter: 'blur(var(--theme-backdrop-blur))',
        border: '1px solid var(--theme-border-glass)',
      }}
    >
      <div className="flex-shrink-0 text-[var(--theme-accent)] mt-1">
        <BELL_ICON_SVG />
      </div>
      <div className="flex-grow">
        <h4 className="font-bold text-[var(--theme-text-dark)]">{notification.title}</h4>
        <p className="text-sm text-[var(--theme-text-light)]">{notification.body}</p>
      </div>
      <button
        onClick={handleDismiss}
        className="p-1 rounded-full text-[var(--theme-text-muted-dark)] hover:text-[var(--theme-text-dark)] hover:bg-black/10 transition-colors"
        aria-label="Dismiss notification"
      >
        <CLOSE_ICON_SVG className="w-5 h-5" />
      </button>
    </div>
  );
};

export default InAppNotification;