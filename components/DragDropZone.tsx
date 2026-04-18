import React from 'react';
import { DOWNLOAD_ICON_SVG } from '../constants';

const DragDropZone: React.FC = () => {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/70 backdrop-blur-md animate-fade-in"
      style={{ pointerEvents: 'none' }} // The overlay itself shouldn't capture mouse events
    >
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-4 border-4 border-dashed border-[var(--theme-accent)] rounded-3xl animate-pulse-slow opacity-80" />
        <div className="text-center text-white">
            <div className="flex justify-center mb-4 text-white/80">
                <DOWNLOAD_ICON_SVG className="w-16 h-16" />
            </div>
            <h2 className="text-3xl font-bold font-dela-gothic-one">Drop files to begin the revelation</h2>
            <p className="mt-2 text-lg text-white/70">Offer your files unto Elior for analysis.</p>
        </div>
      </div>
    </div>
  );
};

export default DragDropZone;