import React from 'react';
import { 
  Code2, 
  BarChart3, 
  Bell, 
  Copy, 
  Download, 
  Sparkles, 
  Check, 
  Sliders,
  ShieldAlert,
  Play
} from 'lucide-react';
import { SCRIPT_PRESETS } from '../data/presets';
import { PineConfig, ScriptPreset } from '../types';

interface NavbarProps {
  activeTab: 'code' | 'chart' | 'analytics' | 'guide';
  setActiveTab: (tab: 'code' | 'chart' | 'analytics' | 'guide') => void;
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
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-600 to-cyan-500 p-0.5 shadow-lg shadow-emerald-950/40">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Code2 className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-100 tracking-tight leading-none">
                  Pine Script <span className="text-emerald-400 font-mono">v5</span> Engine
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                  SIGNAL-ONLY
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">TradingView Indicator Generator & Simulator</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'code'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Code2 className="w-4 h-4" />
              Pine Script Code
            </button>

            <button
              onClick={() => setActiveTab('chart')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'chart'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Interactive Chart Simulator
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'analytics'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Play className="w-4 h-4" />
              Signal Analytics
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'guide'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Bell className="w-4 h-4" />
              Alert Setup Guide
            </button>
          </nav>

          {/* Actions & Presets */}
          <div className="flex items-center gap-2">
            {/* Quick Presets Menu */}
            <div className="relative group">
              <select
                onChange={(e) => {
                  const preset = SCRIPT_PRESETS.find((p) => p.id === e.target.value);
                  if (preset) onApplyPreset(preset);
                }}
                defaultValue=""
                className="bg-slate-950 border border-slate-700/80 hover:border-slate-600 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer font-medium"
              >
                <option value="" disabled>⚡ Load Preset...</option>
                {SCRIPT_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Copy Button */}
            <button
              onClick={onCopyCode}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${
                copied
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30'
              }`}
              title="Copy complete Pine Script code"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy Pine Script'}
            </button>

            {/* Download Button */}
            <button
              onClick={onDownloadCode}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-colors"
              title="Download Pine Script file (.sc)"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="flex md:hidden border-t border-slate-800 py-2 gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('code')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'code' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Code
          </button>
          <button
            onClick={() => setActiveTab('chart')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'chart' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Chart Visualizer
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'analytics' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Analytics
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-1 rounded-md text-xs whitespace-nowrap font-medium ${
              activeTab === 'guide' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Alert Guide
          </button>
        </div>
      </div>
    </header>
  );
};
