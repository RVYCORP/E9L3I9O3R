import React, { useEffect, useRef, useState, useContext } from 'react';
import { CLIPBOARD_ICON_SVG, CLIPBOARD_CHECK_ICON_SVG } from '../constants';
import { ThemeContext } from '../contexts/ThemeContext';

interface MermaidDiagramProps {
  code: string;
}

const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ code }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const { theme } = useContext(ThemeContext)!;
  
  // Use a random ID to avoid collisions if multiple diagrams are on the page
  const diagramId = React.useMemo(() => `mermaid-diagram-${Math.random().toString(36).substr(2, 9)}`, []);

  useEffect(() => {
    if (window.mermaid) {
        window.mermaid.initialize({
            startOnLoad: false,
            theme: 'base',
            themeVariables: {
                background: 'transparent',
                primaryColor: theme.colors.bgDark, // Background of nodes
                primaryTextColor: theme.colors.textDark,
                primaryBorderColor: theme.colors.accent,
                lineColor: theme.colors.textMutedDark,
                secondaryColor: theme.colors.secondary,
                tertiaryColor: theme.colors.bgGlass,
                // flowchart-specific
                nodeBkg: theme.colors.bgDark,
                nodeBorder: theme.colors.accent,
                // sequence-specific
                actorBorder: theme.colors.accent,
                actorTextColor: theme.colors.textDark,
            }
        });

      try {
        window.mermaid.render(diagramId, code, (svg) => {
          setSvgContent(svg);
        });
      } catch(e) {
          console.error("Mermaid rendering error:", e);
          setSvgContent(`<div class="text-red-400 p-4">Error rendering diagram. Please check the Mermaid syntax.</div>`);
      }
    }
  }, [code, diagramId, theme]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="relative rounded-xl max-w-full overflow-hidden border border-[var(--theme-accent)] shadow-[0_0_12px_1px_color-mix(in_srgb,var(--theme-accent)_40%,transparent)] my-4 bg-[var(--theme-bg-glass)]">
      <div className="bg-[var(--theme-code-header-bg)] text-[var(--theme-code-lang-text)] text-xs px-4 py-2 border-b border-white/10 flex justify-between items-center">
        <span className="font-bold">DIVINE SCHEMATIC</span>
        <button
          onClick={handleCopy}
          className="text-xs text-[var(--theme-code-copy-text)] hover:text-[var(--theme-code-copy-hover-text)] transition-colors flex items-center disabled:opacity-50"
          aria-label="Copy Mermaid code"
          disabled={isCopied}
        >
          {isCopied ? <CLIPBOARD_CHECK_ICON_SVG /> : <CLIPBOARD_ICON_SVG />}
          <span className="ml-1.5">{isCopied ? 'Copied!' : 'Copy Code'}</span>
        </button>
      </div>
      <div
        ref={containerRef}
        className="p-4 overflow-auto custom-scrollbar-code flex items-center justify-center"
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
      {/* This div is used by mermaid for rendering and should be hidden */}
      <div id={diagramId} style={{ display: 'none' }} />
    </div>
  );
};

export default MermaidDiagram;
