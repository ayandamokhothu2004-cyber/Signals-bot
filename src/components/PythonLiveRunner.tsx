import React, { useState, useEffect, useRef } from 'react';
import { SignalEvent, TradeStyle } from '../types';
import { livePriceService } from '../services/livePriceService';
import { aiSentimentService } from '../services/aiSentimentService';
import { signalDatabaseService } from '../services/signalDatabaseService';
import { Play, Square, Terminal, ShieldAlert, Cpu, Sparkles, Volume2, Database, RefreshCw, Zap, CheckCircle2, TrendingUp, TrendingDown, Layers, Globe } from 'lucide-react';

export const PythonLiveRunner: React.FC = () => {
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [scanIntervalSeconds, setScanIntervalSeconds] = useState<number>(5);
  const [minConfluenceScore, setMinConfluenceScore] = useState<number>(75);
  const [activeTradeStyle, setActiveTradeStyle] = useState<TradeStyle>('day');
  const [useLondon, setUseLondon] = useState<boolean>(true);
  const [useNY, setUseNY] = useState<boolean>(true);
  const [useAI, setUseAI] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [logs, setLogs] = useState<Array<{ id: string; time: string; text: string; type: 'info' | 'success' | 'warn' | 'signal' | 'ai' }>>([]);
  const [signals, setSignals] = useState<SignalEvent[]>([]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Play audio chime when signal triggers
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // Audio context standard fallback
    }
  };

  // Main 24/7 Simulator Loop
  useEffect(() => {
    if (!isRunning) return;

    const symbols = ['BTCUSD', 'ETHUSD', 'SOLUSD', 'EURUSD', 'XAUUSD'];

    const interval = setInterval(async () => {
      const nowStr = new Date().toLocaleTimeString();
      const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
      
      const timeframeStr = activeTradeStyle === 'scalp' ? '5m' : activeTradeStyle === 'swing' ? '4h' : '15m';

      // Get real live price from livePriceService
      const ticker = livePriceService.getTicker(randomSymbol);
      const currentPrice = ticker ? ticker.price : (randomSymbol === 'BTCUSD' ? 94850 : randomSymbol === 'XAUUSD' ? 2658 : 1.0865);

      // Add scan event
      setLogs((prev) => [
        ...prev.slice(-100),
        {
          id: Math.random().toString(),
          time: nowStr,
          text: `[SCAN] Checking ${randomSymbol} (${timeframeStr} ${activeTradeStyle.toUpperCase()} / 4h HTF) @ ${currentPrice.toFixed(2)} TV & MT5 Synced...`,
          type: 'info'
        }
      ]);

      // Calculate simulated HTF & Confluence
      const htfBias = Math.random() > 0.4 ? 'BULLISH' : 'BEARISH';
      const sessionActive = (useLondon || useNY);
      const sessionName = useLondon && useNY ? 'London / NY Overlap' : (useLondon ? 'London Session' : 'New York Session');
      
      const stVote = Math.random() > 0.3 ? (htfBias === 'BULLISH' ? 'BUY' : 'SELL') : 'NEUTRAL';
      const emaVote = Math.random() > 0.4 ? (htfBias === 'BULLISH' ? 'BUY' : 'SELL') : 'NEUTRAL';
      const rsiVote = Math.random() > 0.5 ? (htfBias === 'BULLISH' ? 'BUY' : 'SELL') : 'NEUTRAL';

      let score = 20;
      if (stVote === (htfBias === 'BULLISH' ? 'BUY' : 'SELL')) score += 25;
      if (emaVote === (htfBias === 'BULLISH' ? 'BUY' : 'SELL')) score += 25;
      if (rsiVote === (htfBias === 'BULLISH' ? 'BUY' : 'SELL')) score += 15;
      if (sessionActive) score += 15;

      // Log status
      setTimeout(async () => {
        setLogs((prev) => [
          ...prev,
          {
            id: Math.random().toString(),
            time: new Date().toLocaleTimeString(),
            text: `[EVAL] ${randomSymbol} @ ${currentPrice.toFixed(2)} | HTF: ${htfBias} | Session: ${sessionName} | Score: ${score}/${minConfluenceScore}`,
            type: score >= minConfluenceScore ? 'warn' : 'info'
          }
        ]);

        // Trigger Signal
        if (score >= minConfluenceScore) {
          const dir = htfBias === 'BULLISH' ? 'BUY' : 'SELL';
          const styleMult = activeTradeStyle === 'scalp' ? 0.006 : activeTradeStyle === 'swing' ? 0.025 : 0.012;
          const slDist = currentPrice * styleMult;
          const slPrice = dir === 'BUY' ? currentPrice - slDist : currentPrice + slDist;
          const tp1Price = dir === 'BUY' ? currentPrice + (slDist * 1.5) : currentPrice - (slDist * 1.5);
          const tp2Price = dir === 'BUY' ? currentPrice + (slDist * 2.5) : currentPrice - (slDist * 2.5);
          const tp3Price = dir === 'BUY' ? currentPrice + (slDist * 4.0) : currentPrice - (slDist * 4.0);

          // Gemini AI Grounded Analysis
          const aiRes = await aiSentimentService.analyzeSignalWithMultiSource(randomSymbol, dir, activeTradeStyle, currentPrice, score);

          if (useAI) {
            setLogs((prev) => [
              ...prev,
              {
                id: Math.random().toString(),
                time: new Date().toLocaleTimeString(),
                text: `[GEMINI MULTI-SOURCE AI] ${randomSymbol} ${dir}: ${aiRes.rationale} (Sources: ${aiRes.sources.slice(0, 2).join(', ')})`,
                type: 'ai'
              }
            ]);
          }

          const newSignal: SignalEvent = {
            id: Math.random().toString().slice(2, 8),
            barIndex: 100,
            time: new Date().toLocaleTimeString(),
            timestamp: Date.now(),
            symbol: randomSymbol,
            timeframe: timeframeStr,
            tradeStyle: activeTradeStyle,
            direction: dir,
            entryPrice: currentPrice,
            slPrice: slPrice,
            tp1Price: tp1Price,
            tp2Price: tp2Price,
            tp3Price: tp3Price,
            riskReward: 2.5,
            confluenceScore: score,
            htfBias: htfBias,
            sessionName: sessionName,
            status: 'OPEN',
            aiAnalysis: aiRes
          };

          setSignals((prev) => [newSignal, ...prev.slice(0, 19)]);
          signalDatabaseService.addSignal(newSignal);

          setLogs((prev) => [
            ...prev,
            {
              id: Math.random().toString(),
              time: new Date().toLocaleTimeString(),
              text: `🚨 [SIGNAL DISPATCH] ${dir} ${activeTradeStyle.toUpperCase()} ${randomSymbol} @ ${currentPrice.toFixed(2)} | SL: ${slPrice.toFixed(2)} | TP1: ${tp1Price.toFixed(2)} | Telegram & Discord Alert Fired!`,
              type: 'signal'
            }
          ]);

          playChime();
        }
      }, 500);

    }, scanIntervalSeconds * 1000);

    return () => clearInterval(interval);
  }, [isRunning, scanIntervalSeconds, minConfluenceScore, activeTradeStyle, useLondon, useNY, useAI, soundEnabled]);

  const clearTerminal = () => setLogs([]);

  return (
    <div className="space-y-6">
      {/* Top Banner Control Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl border ${isRunning ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'}`}>
              <Terminal className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`} />
                <h2 className="text-xl font-bold text-white">24/7 Python Bot Simulator & Terminal</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Real-time execution preview synchronized with TradingView & MetaTrader 5 (MT5) live price feeds and Gemini AI multi-source analysis.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-lg ${
                isRunning
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30'
              }`}
            >
              {isRunning ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
              {isRunning ? 'Pause Bot Engine' : 'Start 24/7 Bot Engine'}
            </button>

            <button
              onClick={clearTerminal}
              className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors border border-slate-700"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Clear Console
            </button>
          </div>
        </div>

        {/* Live Config Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 pt-6">
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Trade Style Scanner
            </label>
            <div className="flex bg-slate-900 p-1 rounded border border-slate-800">
              {(['scalp', 'day', 'swing'] as TradeStyle[]).map((st) => (
                <button
                  key={st}
                  onClick={() => setActiveTradeStyle(st)}
                  className={`flex-1 py-1 text-[10px] font-bold uppercase rounded transition-all ${
                    activeTradeStyle === st
                      ? st === 'scalp' ? 'bg-amber-500 text-slate-950' : st === 'swing' ? 'bg-purple-500 text-white' : 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Min Confluence Score
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="50"
                max="90"
                value={minConfluenceScore}
                onChange={(e) => setMinConfluenceScore(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <span className="font-mono font-bold text-indigo-400 text-sm">{minConfluenceScore}</span>
            </div>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Scan Speed
            </label>
            <select
              value={scanIntervalSeconds}
              onChange={(e) => setScanIntervalSeconds(Number(e.target.value))}
              className="w-full bg-slate-900 text-slate-200 text-xs font-mono rounded p-1.5 border border-slate-700"
            >
              <option value={3}>3s (Fast Scan)</option>
              <option value={5}>5s (Standard)</option>
              <option value={10}>10s (Production Speed)</option>
            </select>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Session & AI Toggles
            </label>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setUseLondon(!useLondon)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                  useLondon ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/40' : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}
              >
                London
              </button>
              <button
                onClick={() => setUseNY(!useNY)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                  useNY ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/40' : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}
              >
                New York
              </button>
              <button
                onClick={() => setUseAI(!useAI)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                  useAI ? 'bg-amber-600/30 text-amber-300 border-amber-500/40' : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}
              >
                Gemini AI
              </button>
            </div>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Alert Audio Sound
            </label>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`w-full py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-2 border transition-colors ${
                soundEnabled ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {soundEnabled ? 'Terminal Sound Enabled' : 'Sound Muted'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Terminal Output & SQLite Triggered Signals Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Terminal Screen */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col h-[480px]">
          <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              </div>
              <span className="font-mono text-xs font-semibold text-slate-300 ml-2">bash - python main.py</span>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
              <Zap className="w-3 h-3" />
              24/7 Live Event Stream
            </span>
          </div>

          <div className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-1.5 text-slate-300 leading-relaxed bg-black/90">
            {logs.length === 0 ? (
              <div className="text-slate-600 italic">Waiting for bot logs...</div>
            ) : (
              logs.map((log) => {
                let colorClass = 'text-slate-400';
                if (log.type === 'warn') colorClass = 'text-amber-400 font-semibold';
                if (log.type === 'signal') colorClass = 'text-emerald-400 font-bold bg-emerald-950/40 p-1 rounded border border-emerald-500/30';
                if (log.type === 'ai') colorClass = 'text-purple-300 italic bg-purple-950/30 p-1 rounded border border-purple-500/20';

                return (
                  <div key={log.id} className={`${colorClass} transition-all`}>
                    <span className="text-slate-600 mr-2">[{log.time}]</span>
                    <span>{log.text}</span>
                  </div>
                );
              })
            )}
            <div ref={terminalEndRef} />
          </div>
        </div>

        {/* SQLite Real-time Signal DB View */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col h-[480px]">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-white text-sm">SQLite Logged Signals (signals.db)</h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-800 text-slate-300 font-semibold">
              {signals.length} Triggered
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {signals.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-2">
                <ShieldAlert className="w-8 h-8 text-slate-600" />
                <p className="text-xs">No signals triggered yet. The scanner is actively monitoring multi-factor confluence.</p>
              </div>
            ) : (
              signals.map((sig) => (
                <div key={sig.id} className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2 hover:border-slate-700 transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-black ${
                        sig.direction === 'BUY' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {sig.direction === 'BUY' ? <TrendingUp className="w-3 h-3 inline mr-1" /> : <TrendingDown className="w-3 h-3 inline mr-1" />}
                        {sig.direction}
                      </span>
                      <span className="font-bold text-white text-sm">{sig.symbol}</span>
                      <span className="text-[10px] uppercase font-bold text-cyan-400 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800">
                        {sig.tradeStyle}
                      </span>
                    </div>

                    <span className="text-[11px] font-mono text-indigo-400 font-semibold">
                      Score: {sig.confluenceScore}/100
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-900 p-2 rounded border border-slate-800/80">
                    <div>
                      <span className="text-slate-500 text-[10px] block">ENTRY (TV & MT5)</span>
                      <span className="text-slate-200 font-semibold">{sig.entryPrice.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">STOP LOSS</span>
                      <span className="text-rose-400 font-semibold">{sig.slPrice.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">TP1 Target</span>
                      <span className="text-emerald-400 font-semibold">{sig.tp1Price.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">TP3 Target</span>
                      <span className="text-emerald-300 font-semibold">{sig.tp3Price.toFixed(2)}</span>
                    </div>
                  </div>

                  {sig.aiAnalysis && (
                    <div className="text-[11px] bg-slate-900/60 p-2 rounded border border-slate-800/60 text-slate-300 space-y-1">
                      <div className="flex items-center gap-1 font-bold text-amber-400 text-[10px]">
                        <Sparkles className="w-3 h-3" />
                        Gemini Multi-Source Grounding:
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2">{sig.aiAnalysis.rationale}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                    <span>HTF: {sig.htfBias}</span>
                    <span className="text-emerald-400 font-medium">Telegram & Discord Dispatched</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

