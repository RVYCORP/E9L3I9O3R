import React from 'react';

interface PromptCardProps {
  title: string;
  description: string;
  onClick: () => void;
  className?: string;
}

const PromptCard: React.FC<PromptCardProps> = ({ title, description, onClick, className }) => {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left transition-all group ${className || 'p-4 glass-scroll rounded-xl'}`}
    >
      <div className="relative z-10 flex flex-col gap-1">
        <h3 className="font-sacred text-[8px] sm:text-[10px] text-white/40 group-hover:text-[var(--theme-primary)] transition-colors uppercase tracking-widest truncate">{title}</h3>
        {description && <p className="text-[7px] text-white/20 leading-tight font-sans italic opacity-0 group-hover:opacity-100 transition-opacity duration-700">{description}</p>}
      </div>
    </button>
  );
};

export default PromptCard;