import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Download, 
  Search, 
  FileCode, 
  Sparkles, 
  ExternalLink,
  BookOpen
} from 'lucide-react';

interface PineCodeViewerProps {
  code: string;
  onCopy: () => void;
  onDownload: () => void;
  copied: boolean;
  scriptTitle: string;
}

export const PineCodeViewer: React.FC<PineCodeViewerProps> = ({
  code,
  onCopy,
  onDownload,
  copied,
  scriptTitle,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const lines = code.split('\n');

  const scrollToSection = (keyword: string) => {
    const matchedLineIndex = lines.findIndex((l) => l.toLowerCase().includes(keyword.toLowerCase()));
    if (matchedLineIndex !== -1) {
      const el = document.getElementById(`line-${matchedLineIndex + 1}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg">
      
      {/* Code Header Controls */}
      <div className="bg-slate-950 p-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        
        {/* Title & Badge */}
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold font-mono text-slate-200">
            {scriptTitle}.pine
          </h3>
          <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
            v5 INDICATOR
          </span>
        </div>

        {/* Quick Section Jumpers */}
        <div className="hidden lg:flex items-center gap-1 text-[11px]">
          <span className="text-slate-500 font-medium mr-1">Jump to:</span>
          <button
            onClick={() => scrollToSection('SECTION 1: USER INPUTS')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
          >
            Inputs
          </button>
          <button
            onClick={() => scrollToSection('SECTION 2: TECHNICAL INDICATORS')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
          >
            HTF Security
          </button>
          <button
            onClick={() => scrollToSection('SECTION 3: SIGNAL EVALUATION')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
          >
            Confluence Engine
          </button>
          <button
            onClick={() => scrollToSection('SECTION 6: LIVE MOVABLE')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
          >
            Dashboard
          </button>
          <button
            onClick={() => scrollToSection('SECTION 7: TRADINGVIEW SOUND ALERTS')}
            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
          >
            Alerts
          </button>
        </div>

        {/* Search & Main Actions */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" />
            <input
              type="text"
              placeholder="Search Pine Code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1 bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 w-36 sm:w-48 font-mono"
            />
          </div>

          <button
            onClick={onCopy}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
              copied
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied to Clipboard!' : 'Copy Code'}
          </button>

          <button
            onClick={onDownload}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700/60 transition-colors"
            title="Download .sc file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Code Text Window */}
      <div className="flex-1 overflow-y-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed select-text">
        <pre className="text-slate-300 whitespace-pre font-mono">
          {lines.map((line, idx) => {
            const lineNumber = idx + 1;
            const isHighlight = searchQuery && line.toLowerCase().includes(searchQuery.toLowerCase());
            const isComment = line.trim().startsWith('//');
            const isSectionHeader = line.includes('SECTION') || line.includes('===');
            const isInput = line.includes('input.');
            const isPlot = line.includes('plot(') || line.includes('plotshape(');

            let lineColor = 'text-slate-300';
            if (isComment) lineColor = 'text-slate-500 italic';
            else if (isSectionHeader) lineColor = 'text-emerald-400 font-bold';
            else if (isInput) lineColor = 'text-cyan-400';
            else if (isPlot) lineColor = 'text-purple-400';

            return (
              <div
                key={idx}
                id={`line-${lineNumber}`}
                className={`flex gap-4 hover:bg-slate-900/60 rounded px-1 ${
                  isHighlight ? 'bg-amber-500/20 border-l-2 border-amber-400' : ''
                }`}
              >
                <span className="text-slate-600 font-mono text-right w-10 shrink-0 select-none border-r border-slate-800 pr-3">
                  {lineNumber}
                </span>
                <span className={`flex-1 font-mono ${lineColor}`}>
                  {line}
                </span>
              </div>
            );
          })}
        </pre>
      </div>

      {/* Footer Banner */}
      <div className="bg-slate-950 border-t border-slate-800 p-2.5 px-4 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Ready to paste in TradingView! Open <strong>Pine Editor</strong> &rarr; Paste &rarr; Click <strong>Add to Chart</strong>.
          </span>
        </div>
        <a
          href="https://www.tradingview.com/pine-script-docs/"
          target="_blank"
          rel="noreferrer"
          className="hidden sm:flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors font-medium text-xs"
        >
          TradingView Docs <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
