import React, { useState } from 'react';
import { PineConfig } from './types';
import { defaultPineConfig } from './pineScriptGenerator';
import { Navbar, MainTab } from './components/Navbar';
import { BotDashboardHome } from './components/BotDashboardHome';
import { PythonLiveRunner } from './components/PythonLiveRunner';
import { InteractiveChartSimulator } from './components/InteractiveChartSimulator';
import { SignalHistoryTable } from './components/SignalHistoryTable';
import { PerformanceBacktestStats } from './components/PerformanceBacktestStats';
import { MarketNewsFeed } from './components/MarketNewsFeed';

export default function App() {
  const [config, setConfig] = useState<PineConfig>(defaultPineConfig);
  const [activeTab, setActiveTab] = useState<MainTab>('home');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Top Main Application Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Workspace Layout Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        
        {/* 1. Home Dashboard Page */}
        {activeTab === 'home' && (
          <BotDashboardHome onNavigate={(tab: MainTab) => setActiveTab(tab)} />
        )}

        {/* 2. Live Signal Execution Terminal */}
        {activeTab === 'live-signals' && (
          <PythonLiveRunner />
        )}

        {/* 3. Interactive Chart Visualizer */}
        {activeTab === 'chart-simulator' && (
          <InteractiveChartSimulator
            config={config}
            onConfigChange={setConfig}
          />
        )}

        {/* 4. Signal History & Custom Capital Simulator Table */}
        {activeTab === 'signal-history' && (
          <SignalHistoryTable />
        )}

        {/* 5. Quantitative Bot Performance & Strategy Analytics */}
        {activeTab === 'analytics' && (
          <PerformanceBacktestStats
            config={config}
          />
        )}

        {/* 6. Real-time Market News & Macro Grounding Feed */}
        {activeTab === 'news' && (
          <MarketNewsFeed />
        )}

      </main>

      {/* Modern App Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>ApexQuant Trading Signal Bot • 24/7 Automated Confluence Platform</span>
          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Binance / TV Feed Active</span>
            <span>Gemini AI Grounded</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
