import React, { useState } from 'react';
import { pythonFiles, PythonFile } from '../data/pythonBotCodebase';
import { Copy, Check, FileCode, Terminal, Download, Cpu, ShieldAlert, FolderGit2, Play } from 'lucide-react';

interface PythonCodeExplorerProps {
  onSwitchToRunner?: () => void;
}

export const PythonCodeExplorer: React.FC<PythonCodeExplorerProps> = ({ onSwitchToRunner }) => {
  const [selectedFile, setSelectedFile] = useState<PythonFile>(pythonFiles[0]);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);

  const handleCopySingle = (file: PythonFile) => {
    navigator.clipboard.writeText(file.content);
    setCopiedFile(file.path);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const handleCopyAllProject = () => {
    const fullProject = pythonFiles
      .map(f => `FILE: ${f.path}\n=========================================\n${f.content}\n\n`)
      .join('\n');
    navigator.clipboard.writeText(fullProject);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const categories = [
    { id: 'core', label: 'Main & Core', icon: Terminal },
    { id: 'strategy', label: 'Modular Strategies', icon: Cpu },
    { id: 'engine', label: 'Confluence & AI', icon: FileCode },
    { id: 'notifications', label: 'Telegram & Discord', icon: ShieldAlert },
    { id: 'storage', label: 'SQLite DB', icon: FolderGit2 },
    { id: 'config', label: 'Config & Deploy', icon: Download },
  ];

  return (
    <div id="python-code-explorer" className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Header bar */}
      <div className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Python 3.11+ Signal Engine
            </span>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Signal-Only (No Real Trades)
            </span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1 flex items-center gap-2">
            24/7 Python Trading Signal Bot Project
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Complete production-ready multi-file repository with modular strategies, Gemini AI, SQLite & Telegram alerts.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onSwitchToRunner && (
            <button
              id="run-bot-simulation-btn"
              onClick={onSwitchToRunner}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-semibold transition-all shadow-md shadow-emerald-900/30"
            >
              <Play className="w-4 h-4 fill-white" />
              Launch Live 24/7 Bot Terminal
            </button>
          )}

          <button
            id="copy-all-python-files-btn"
            onClick={handleCopyAllProject}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-all shadow-md"
          >
            {copiedAll ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            {copiedAll ? 'Copied Full Project!' : 'Copy All Files'}
          </button>
        </div>
      </div>

      {/* Main Grid: Sidebar File Tree + Code Editor Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Left Directory Sidebar */}
        <div className="lg:col-span-4 bg-slate-950/80 border-r border-slate-800 p-4 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2">
            Project Repository Structure
          </div>

          <div className="space-y-3">
            {categories.map((cat) => {
              const catFiles = pythonFiles.filter(f => f.category === cat.id);
              if (catFiles.length === 0) return null;
              const IconComp = cat.icon;

              return (
                <div key={cat.id} className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 px-2 py-1">
                    <IconComp className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{cat.label}</span>
                  </div>

                  <div className="space-y-1 pl-2">
                    {catFiles.map((file) => {
                      const isSelected = selectedFile.path === file.path;
                      return (
                        <button
                          key={file.path}
                          id={`file-btn-${file.filename.replace('.', '-')}`}
                          onClick={() => setSelectedFile(file)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-all flex items-center justify-between group ${
                            isSelected
                              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="truncate">{file.path}</span>
                          <span className="text-[10px] text-slate-500 group-hover:text-slate-400 uppercase">
                            {file.language}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-xs text-slate-400 space-y-2">
            <div className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              Deployment Quick-Command
            </div>
            <code className="block bg-slate-950 p-2 rounded text-[11px] font-mono text-emerald-400 border border-slate-800">
              pip install -r requirements.txt && python main.py
            </code>
          </div>
        </div>

        {/* Right Code Viewer */}
        <div className="lg:col-span-8 flex flex-col bg-slate-900">
          {/* File Tab Navigation Bar */}
          <div className="bg-slate-950/60 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-indigo-400" />
              <span className="font-mono text-sm text-slate-200 font-semibold">{selectedFile.path}</span>
              <span className="text-xs text-slate-500 font-normal">({selectedFile.description})</span>
            </div>

            <button
              id={`copy-single-file-btn-${selectedFile.filename.replace('.', '-')}`}
              onClick={() => handleCopySingle(selectedFile)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-medium transition-colors border border-slate-700"
            >
              {copiedFile === selectedFile.path ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedFile === selectedFile.path ? 'Copied File' : 'Copy File'}
            </button>
          </div>

          {/* Code Viewer Body */}
          <div className="flex-1 p-4 overflow-x-auto font-mono text-xs text-slate-300 leading-relaxed bg-slate-950/90 select-text">
            <pre className="whitespace-pre">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
