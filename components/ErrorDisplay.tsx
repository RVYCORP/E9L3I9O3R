import React from 'react';
import { WARNING_ICON_SVG, CLOSE_ICON_SVG } from '../constants';

interface ErrorDisplayProps {
  message: string;
  onDismiss: () => void;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message, onDismiss }) => {
  return (
    <div 
      className="fixed bottom-24 left-1/2 -translate-x-1/2 max-w-lg w-full px-4 z-[100] animate-fade-in-up"
      role="alert"
    >
      <div 
        className="flex items-center justify-between p-4 rounded-xl shadow-2xl text-white"
        style={{
            backgroundColor: 'rgba(200, 38, 38, 0.8)', // A deeper, more serious red
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
        }}
      >
        <div className="flex items-center">
            <WARNING_ICON_SVG className="h-6 w-6 mr-3 flex-shrink-0" />
            <span className="text-sm font-medium">{message}</span>
        </div>
        <button onClick={onDismiss} className="p-1 rounded-full hover:bg-white/20 transition-colors flex-shrink-0 ml-4" aria-label="Dismiss error">
            <CLOSE_ICON_SVG className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default ErrorDisplay;