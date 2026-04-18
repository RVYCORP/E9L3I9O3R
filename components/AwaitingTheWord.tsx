import React from 'react';

const AwaitingTheWord: React.FC = () => {
  return (
    <div className="relative h-20 flex items-center justify-center animate-fade-in-up" style={{ animationDelay: '200ms' }}>
      <h1
        className="text-2xl tracking-wider text-center uppercase font-dela-gothic-one text-[var(--theme-text-muted-light)] animate-simple-pulse"
      >
        Awaiting The Word...
      </h1>
      <style>{`
        @keyframes simple-pulse {
          0%, 100% {
            opacity: 0.7;
          }
          50% {
            opacity: 1;
          }
        }
        .animate-simple-pulse {
          animation: simple-pulse 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default AwaitingTheWord;