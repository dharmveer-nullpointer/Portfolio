import { useState, useMemo } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/tokyo-night-dark.css';

const CodeBlock = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const cleanCode = useMemo(() => {
    return String(code || '').replace(/\n$/, '');
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cleanCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard', err);
    }
  };

  const highlightedHtml = useMemo(() => {
    if (!cleanCode) return '';
    try {
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(cleanCode, { language }).value;
      }
      return hljs.highlightAuto(cleanCode).value;
    } catch {
      return cleanCode;
    }
  }, [cleanCode, language]);

  return (
    <div className="my-6 rounded-lg overflow-hidden border border-[#414868] bg-[#16161e] shadow-xl group">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#1f2335] border-b border-[#414868]/60">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#f7768e]/90 shadow-sm" />
          <div className="w-3 h-3 rounded-full bg-[#e0af68]/90 shadow-sm" />
          <div className="w-3 h-3 rounded-full bg-[#9ece6a]/90 shadow-sm" />
          <span className="ml-2 font-mono text-xs text-[#a9b1d6] tracking-wide">
            {language || 'plaintext'}
          </span>
        </div>

        {/* Copy Button */}
        
      </div>

      {/* Code Area */}
      <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed bg-[#16161e]">
        <code
          className={`hljs language-${language || 'text'}`}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </pre>
    </div>
  );
};

export default CodeBlock;
