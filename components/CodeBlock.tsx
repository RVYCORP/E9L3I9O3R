import React, { useState, useEffect, useRef } from 'react';
import { CLIPBOARD_ICON_SVG, CLIPBOARD_CHECK_ICON_SVG } from '../constants';

interface CodeBlockProps {
    lang: string;
    code: string;
    containerClassName?: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ lang, code, containerClassName }) => {
    const [isCopied, setIsCopied] = useState(false);
    const codeRef = useRef<HTMLElement>(null);

    const getHighlightLanguage = (lang: string) => {
        const langMap: { [key:string]: string } = {
            'js': 'javascript',
            'jsx': 'javascript',
            'tsx': 'typescript',
            'html': 'xml',
            'py': 'python',
            'ts': 'typescript',
            'php': 'php',
            'vbs': 'vbnet',
            'vbscript': 'vbnet',
        };
        return langMap[lang.toLowerCase()] || lang.toLowerCase();
    };

    useEffect(() => {
        if (codeRef.current && typeof window !== 'undefined' && window.hljs) {
            // Set the raw code content first
            codeRef.current.textContent = code;
            // Then apply highlighting
            try {
                window.hljs.highlightElement(codeRef.current);
            } catch (e) {
                console.error("Highlighting error:", e);
                // The raw text content is already set, so it will display un-highlighted
            }
        }
    }, [code, lang]);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const language = getHighlightLanguage(lang);

    return (
        <div 
            className={`relative rounded-xl max-w-full overflow-hidden border border-[var(--theme-accent)] shadow-[0_0_12px_1px_color-mix(in_srgb,var(--theme-accent)_40%,transparent)] ${containerClassName || 'my-4'}`}
            style={{ background: 'var(--theme-code-bg)' }}
        >
            <div className="bg-[var(--theme-code-header-bg)] text-[var(--theme-code-lang-text)] text-xs px-4 py-2 border-b border-white/10 flex justify-between items-center">
                <span className="font-bold">{lang.toUpperCase()}</span>
                <button
                    onClick={handleCopy}
                    className="text-xs text-[var(--theme-code-copy-text)] hover:text-[var(--theme-code-copy-hover-text)] transition-colors flex items-center disabled:opacity-50"
                    aria-label="Copy code"
                    disabled={isCopied}
                >
                    {isCopied ? <CLIPBOARD_CHECK_ICON_SVG /> : <CLIPBOARD_ICON_SVG />}
                    <span className="ml-1.5">{isCopied ? 'Copied!' : 'Copy'}</span>
                </button>
            </div>
            <div className="overflow-auto custom-scrollbar-code">
                <pre className="!p-0 !m-0" style={{ background: 'transparent' }}>
                    {/* The text content will be set by the useEffect hook for highlighting */}
                    <code
                        ref={codeRef}
                        className={`hljs language-${language} !p-4`}
                        style={{ background: 'transparent' }}
                    >
                        {/* Fallback for no-JS or if highlighting fails before useEffect runs */}
                        {code}
                    </code>
                </pre>
            </div>
             <style>{`
                .custom-scrollbar-code::-webkit-scrollbar { width: 6px; height: 6px; }
                .custom-scrollbar-code::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar-code::-webkit-scrollbar-thumb { background: var(--theme-scrollbar-thumb); border-radius: 3px; }
                .custom-scrollbar-code::-webkit-scrollbar-thumb:hover { background: var(--theme-scrollbar-thumb-hover); }
            `}</style>
        </div>
    );
};

export default CodeBlock;