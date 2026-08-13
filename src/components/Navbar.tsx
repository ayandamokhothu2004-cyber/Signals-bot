import React from 'react';
import { 
  Code2, 
  BarChart3, 
  Bell, 
  Copy, 
  Download, 
  Terminal,
  Play,
  Cpu,
  FileCode,
  Database
} from 'lucide-react';
import { SCRIPT_PRESETS } from '../data/presets';
import { PineConfig, ScriptPreset } from '../types';

export type MainTab = 'python-code' | 'python-runner' | 'signal-history' | 'pine-code' | 'pine-chart' | 'pine-analytics' | 'pine-guide';

interface NavbarProps {
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  config: PineConfig;
  onApplyPreset: (preset: ScriptPreset) => void;
  onCopyCode: () => void;
  onDownloadCode: () => void;
  copied: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  config,
  onApplyPreset,
  onCopyCode,
  onDownloadCode,
  copied,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-600 to-emerald-500 p-0.5 shadow-lg shadow-indigo-950/40">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Terminal className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight leading-none">
                  24/7 Quant Trading <span className="text-indigo-400 font-mono">Signal Bot</span>
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                  SIGNAL-ONLY
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Python Bot Engine & TradingView Pine Script v5 Generator</p>
            </div>
          </div>

          {/* Main Navigation Tabs */}
          <nav className="hidden lg:flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => setActiveTab('python-code')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'python-code'
                  ? 'bg-indigo-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              Python Bot Code
            </button>

            <button
              onClick={() => setActiveTab('python-runner')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'python-runner'
                  ? 'bg-emerald-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              24/7 Live Terminal
            </button>

            <button
              onClick={() => setActiveTab('signal-history')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'signal-history'
                  ? 'bg-purple-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Signal History
            </button>

            <div className="h-4 w-[1px] bg-slate-800 mx-1" />

            <button
              onClick={() => setActiveTab('pine-code')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'pine-code'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Pine Script v5
            </button>

            <button
              onClick={() => setActiveTab('pine-chart')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'pine-chart'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Chart Visualizer
            </button>

            <button
              onClick={() => setActiveTab('pine-analytics')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'pine-analytics'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              Analytics
            </button>
          </nav>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('python-code')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 rounded-lg text-xs font-semibold border border-indigo-500/30 transition-all"
            >
              <Terminal className="w-3.5 h-3.5" />
              View Python Repo
            </button>

            <button
              onClick={onCopyCode}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${
                copied
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30'
              }`}
              title="Copy complete Pine Script code"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied Pine Script!' : 'Copy Pine Script'}
            </button>
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="flex lg:hidden border-t border-slate-800 py-2 gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('python-code')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'python-code' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            Python Code
          </button>
          <button
            onClick={() => setActiveTab('python-runner')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'python-runner' ? 'bg-emerald-600 text-white' : 'text-slate-400'
            }`}
          >
            24/7 Live Terminal
          </button>
          <button
            onClick={() => setActiveTab('signal-history')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'signal-history' ? 'bg-purple-600 text-white' : 'text-slate-400'
            }`}
          >
            Signal History
          </button>
          <button
            onClick={() => setActiveTab('pine-code')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'pine-code' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Pine Script
          </button>
          <button
            onClick={() => setActiveTab('pine-chart')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'pine-chart' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Chart
          </button>
        </div>
      </div>
    </header>
  );
};

