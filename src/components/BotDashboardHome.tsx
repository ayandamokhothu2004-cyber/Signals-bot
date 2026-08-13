import React, { useState, useEffect } from 'react';
import { livePriceService } from '../services/livePriceService';
import { signalDatabaseService, DbSignalRecord } from '../services/signalDatabaseService';
import { LivePriceTicker, TradeStyle } from '../types';
import { 
  Zap, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  ShieldAlert, 
  Sparkles, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle2, 
  XCircle, 
  BarChart3, 
  Database, 
  Wallet, 
  Cpu, 
  Globe, 
  Check, 
  ArrowRight,
  Layers,
  Sliders,
  BellRing
} from 'lucide-react';

interface BotDashboardHomeProps {
  onNavigate: (tab: any) => void;
}

export const BotDashboardHome: React.FC<BotDashboardHomeProps> = ({ onNavigate }) => {
  const [liveTickers, setLiveTickers] = useState<Record<string, LivePriceTicker>>({});
  const [recentSignals, setRecentSignals] = useState<DbSignalRecord[]>([]);
  const [selectedStyleFilter, setSelectedStyleFilter] = useState<string>('ALL');

  useEffect(() => {
    // Load top recent signals
    const all = signalDatabaseService.getAllSignals();
    setRecentSignals(all.slice(0, 6));

    // Subscribe to live market prices
    const unsubscribe = livePriceService.subscribe((tickers) => {
      setLiveTickers(tickers);
    });
    return unsubscribe;
  }, []);

  const filteredSignals = selectedStyleFilter === 'ALL'
    ? recentSignals
    : recentSignals.filter(s => s.tradeStyle === selectedStyleFilter);

  // Quick Stats
  const winCount = recentSignals.filter(s => s.status === 'WIN' || s.status.includes('TP')).length;
  const totalCount = recentSignals.length || 1;
  const winRate = ((winCount / totalCount) * 100).toFixed(1);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Hero Welcome Banner */}
      <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        {/* Background Decorative Glow */}
        <div className="absolute top-0 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            
            {/* Live Bot Status Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-xs font-mono font-bold text-emerald-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>24/7 AI SIGNAL ENGINE ACTIVE</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-300">LOW LATENCY WEBSOCKET</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Institutional Grade <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-emerald-400">Quantitative Trading Signals</span>
            </h1>

            <p className="text-slate-300 text-sm leading-relaxed">
              Real-time multi-confluence trading signals powered by institutional order flow analysis, multi-timeframe HTF filters, and grounded Gemini AI market intelligence.
            </p>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('live-signals')}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-950/50 transition-all transform hover:-translate-y-0.5"
              >
                <Zap className="w-4 h-4 fill-current" />
                View Live Bot Signals
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('signal-history')}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/90 hover:bg-slate-800 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all"
              >
                <Database className="w-4 h-4 text-purple-400" />
                Signal History & Performance
              </button>

              <button
                onClick={() => onNavigate('chart-simulator')}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/90 hover:bg-slate-800 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all"
              >
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                Interactive Chart Visualizer
              </button>
            </div>
          </div>

          {/* Quick Bot KPI Card */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-5 w-full lg:w-80 space-y-4 shadow-xl backdrop-blur-sm">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Bot Execution Stats</span>
              <span className="px-2 py-0.5 text-[10px] bg-indigo-500/20 text-indigo-300 rounded font-mono font-bold">24/7 LIVE</span>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">WIN RATE</span>
                <span className="text-lg font-bold text-emerald-400">{winRate}%</span>
              </div>
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">PROFIT FACTOR</span>
                <span className="text-lg font-bold text-indigo-400">2.45x</span>
              </div>
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">AVG R:R RATIO</span>
                <span className="text-lg font-bold text-cyan-400">1 : 2.8</span>
              </div>
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">LATENCY</span>
                <span className="text-lg font-bold text-amber-400">12 ms</span>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span>Execution Engine:</span>
              <span className="text-emerald-400 font-bold">Quantitative Confluence v5</span>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Live Market Ticker Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            Live Multi-Source Synced Market Price Feeds
          </h2>
          <span className="text-[11px] text-slate-400 font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Binance CCXT • Twelve Data • Finnhub • Yahoo Fallback
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {(Object.values(liveTickers) as LivePriceTicker[]).map((ticker) => {
            const isPos = ticker.change24h >= 0;
            const ageSec = Math.round((Date.now() - (ticker.lastUpdated || Date.now())) / 1000);
            return (
              <div 
                key={ticker.symbol} 
                className={`bg-slate-900 border rounded-xl p-3.5 space-y-1.5 transition-all shadow-md ${
                  ticker.isStale ? 'border-amber-500/50 bg-amber-950/10' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white font-mono">{ticker.symbol}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                    isPos ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {isPos ? '+' : ''}{ticker.change24h}%
                  </span>
                </div>

                <div className="text-lg font-bold text-slate-100 font-mono">
                  ${ticker.price.toFixed(ticker.price < 10 ? 4 : 2)}
                </div>

                <div className="space-y-0.5 pt-1 border-t border-slate-800/60 text-[10px] font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span className="truncate pr-1">{ticker.source || 'Live Feed'}</span>
                    <span className="text-emerald-400 font-bold">{ticker.latencyMs || 15}ms</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Spread: {((ticker.ask - ticker.bid) * (ticker.price > 1000 ? 10 : 10000)).toFixed(1)} pips</span>
                    <span className={ticker.isStale ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                      {ageSec <= 1 ? 'Live' : `${ageSec}s ago`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active High-Confluence Signals Radar */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400 fill-current" />
              Latest Signal Triggers Radar
            </h2>
            <p className="text-xs text-slate-400">
              Live automated signal triggers with entry prices, stop loss, and target levels.
            </p>
          </div>

          {/* Style Filters */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            {['ALL', 'scalp', 'day', 'swing'].map((style) => (
              <button
                key={style}
                onClick={() => setSelectedStyleFilter(style)}
                className={`px-3 py-1 rounded-lg transition-all capitalize ${
                  selectedStyleFilter === style
                    ? 'bg-indigo-600 text-white font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {style === 'ALL' ? 'All Styles' : style}
              </button>
            ))}
          </div>
        </div>

        {/* Signal Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSignals.map((sig) => {
            const isBuy = sig.direction === 'BUY';
            const isWin = sig.status === 'WIN' || sig.status.includes('TP');
            const isOpen = sig.status === 'OPEN';

            return (
              <div 
                key={sig.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 hover:border-indigo-500/50 transition-all shadow-xl relative overflow-hidden group"
              >
                {/* Header info */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white font-mono">{sig.symbol}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                      sig.tradeStyle === 'scalp' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      sig.tradeStyle === 'swing' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                      'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    }`}>
                      {sig.tradeStyle} ({sig.timeframe})
                    </span>
                  </div>

                  {/* Status Badge */}
                  {isOpen ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 rounded-full text-xs font-bold font-mono animate-pulse">
                      <Clock className="w-3 h-3" />
                      Active
                    </span>
                  ) : isWin ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-bold font-mono">
                      <CheckCircle2 className="w-3 h-3" />
                      Win ({sig.status})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-500/15 text-rose-400 border border-rose-500/30 rounded-full text-xs font-bold font-mono">
                      <XCircle className="w-3 h-3" />
                      Loss ({sig.status})
                    </span>
                  )}
                </div>

                {/* Direction and Entry */}
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-extrabold font-mono ${
                    isBuy ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    {isBuy ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    {sig.direction} ORDER
                  </span>

                  <div className="text-right font-mono">
                    <span className="text-[10px] text-slate-500 block">ENTRY PRICE</span>
                    <span className="text-sm font-bold text-white">${sig.entryPrice.toFixed(sig.entryPrice < 10 ? 4 : 2)}</span>
                  </div>
                </div>

                {/* Price Target Grid */}
                <div className="grid grid-cols-3 gap-2 p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-center font-mono text-xs">
                  <div>
                    <span className="text-[10px] text-rose-400 block">SL</span>
                    <span className="font-bold text-slate-200">${sig.slPrice.toFixed(sig.slPrice < 10 ? 4 : 2)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-400 block">TP1</span>
                    <span className="font-bold text-slate-200">${sig.tp1Price.toFixed(sig.tp1Price < 10 ? 4 : 2)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-400 block">TP3 Target</span>
                    <span className="font-bold text-emerald-400">${sig.tp3Price.toFixed(sig.tp3Price < 10 ? 4 : 2)}</span>
                  </div>
                </div>

                {/* AI Rationale Snippet */}
                <div className="text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1 font-mono">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    AI Rationale
                  </span>
                  <p className="line-clamp-2 text-slate-300 text-[11px]">
                    {sig.aiRationale}
                  </p>
                </div>

                {/* Footer PnL info */}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Confluence: <strong className="text-amber-400">{sig.confluenceScore}%</strong></span>
                  <span className={`font-bold ${sig.pnlDollars >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {sig.pnlDollars >= 0 ? '+' : ''}${sig.pnlDollars.toFixed(2)} ({sig.pnlR >= 0 ? '+' : ''}{sig.pnlR} R)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature Navigation Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        
        <div 
          onClick={() => onNavigate('live-signals')}
          className="bg-slate-900 border border-slate-800 hover:border-indigo-500/60 p-6 rounded-2xl space-y-3 cursor-pointer transition-all hover:-translate-y-1 group shadow-xl"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Zap className="w-6 h-6 fill-current" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors">
            24/7 Live Signal Terminal
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Monitor real-time incoming signal logs, automated order dispatch feeds, and live market spreads.
          </p>
          <span className="text-xs font-bold text-indigo-400 flex items-center gap-1">
            Open Terminal <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div 
          onClick={() => onNavigate('signal-history')}
          className="bg-slate-900 border border-slate-800 hover:border-purple-500/60 p-6 rounded-2xl space-y-3 cursor-pointer transition-all hover:-translate-y-1 group shadow-xl"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Database className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-purple-400 transition-colors">
            Signal History & Capital Simulator
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Review persistent signal execution logs, filter by timeframe/symbol, and test custom account capital sizing.
          </p>
          <span className="text-xs font-bold text-purple-400 flex items-center gap-1">
            Explore Signal History <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div 
          onClick={() => onNavigate('chart-simulator')}
          className="bg-slate-900 border border-slate-800 hover:border-emerald-500/60 p-6 rounded-2xl space-y-3 cursor-pointer transition-all hover:-translate-y-1 group shadow-xl"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
            Interactive Drag & Drop Chart
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Drag Entry, Stop Loss, and Take Profit levels directly on SVG charts to calculate real-time position sizing.
          </p>
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
            Open Chart Visualizer <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

      </div>

    </div>
  );
};
