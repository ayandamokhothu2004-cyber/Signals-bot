import React from 'react';
import { 
  Zap, 
  BarChart3, 
  Database, 
  TrendingUp, 
  Home, 
  Activity, 
  Bot, 
  SlidersHorizontal,
  Bell,
  Sparkles,
  Newspaper
} from 'lucide-react';

export type MainTab = 'home' | 'live-signals' | 'chart-simulator' | 'signal-history' | 'analytics' | 'news';

interface NavbarProps {
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Branding */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-600 to-emerald-500 p-0.5 shadow-lg shadow-indigo-950/40 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Bot className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-100 tracking-tight leading-none">
                  ApexQuant <span className="text-indigo-400 font-mono">Signal Bot</span>
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  24/7 ACTIVE
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Automated High-Confluence Trading Signal Platform</p>
            </div>
          </div>

          {/* Main Navigation Tabs */}
          <nav className="hidden md:flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'home'
                  ? 'bg-indigo-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              Home Page
            </button>

            <button
              onClick={() => setActiveTab('live-signals')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'live-signals'
                  ? 'bg-amber-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              Live Signals
            </button>

            <button
              onClick={() => setActiveTab('chart-simulator')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'chart-simulator'
                  ? 'bg-emerald-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Interactive Chart
            </button>

            <button
              onClick={() => setActiveTab('signal-history')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'signal-history'
                  ? 'bg-purple-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Signal History
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'analytics'
                  ? 'bg-cyan-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Bot Performance
            </button>

            <button
              onClick={() => setActiveTab('news')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'news'
                  ? 'bg-rose-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5 text-rose-400" />
              Market News
            </button>
          </nav>

          {/* Right Action Badge */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('live-signals')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500/20 to-indigo-500/20 hover:from-amber-500/30 hover:to-indigo-500/30 text-amber-300 rounded-lg text-xs font-bold border border-amber-500/30 transition-all shadow-sm"
            >
              <Bell className="w-3.5 h-3.5" />
              Auto Alerts On
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Nav Menu */}
      <div className="md:hidden flex items-center justify-around bg-slate-950 py-2 border-t border-slate-800 text-[11px] font-semibold">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'home' ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}
        >
          <Home className="w-4 h-4" />
          Home
        </button>
        <button
          onClick={() => setActiveTab('live-signals')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'live-signals' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}
        >
          <Zap className="w-4 h-4" />
          Live Bot
        </button>
        <button
          onClick={() => setActiveTab('chart-simulator')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'chart-simulator' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}
        >
          <BarChart3 className="w-4 h-4" />
          Chart
        </button>
        <button
          onClick={() => setActiveTab('signal-history')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'signal-history' ? 'text-purple-400 font-bold' : 'text-slate-400'}`}
        >
          <Database className="w-4 h-4" />
          History
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'analytics' ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}
        >
          <TrendingUp className="w-4 h-4" />
          Analytics
        </button>
      </div>
    </header>
  );
};
