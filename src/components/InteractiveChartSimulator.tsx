import React, { useState, useEffect, useMemo } from 'react';
import { 
  Candlestick, 
  SignalEvent, 
  PineConfig, 
  DashboardStats 
} from '../types';
import { 
  SYMBOL_ASSETS, 
  generateCandlesticks, 
  simulateSignals 
} from '../data/mockMarketData';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  Info, 
  Bell, 
  Activity, 
  SlidersHorizontal,
  Maximize2
} from 'lucide-react';

interface InteractiveChartSimulatorProps {
  config: PineConfig;
}

export const InteractiveChartSimulator: React.FC<InteractiveChartSimulatorProps> = ({ config }) => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSD');
  const [isPlaying, setIsPlaying] = useState(false);
  const [visibleCount, setVisibleCount] = useState(60);
  const [selectedSignal, setSelectedSignal] = useState<SignalEvent | null>(null);

  const asset = SYMBOL_ASSETS.find((a) => a.symbol === selectedSymbol) || SYMBOL_ASSETS[0];

  // Generate full candles
  const rawCandles = useMemo(() => {
    return generateCandlesticks(asset, 120);
  }, [asset]);

  // Sliced candles based on current simulation progress
  const currentCandles = useMemo(() => {
    return rawCandles.slice(0, visibleCount);
  }, [rawCandles, visibleCount]);

  // Run simulation engine on current candles
  const { signals, stats } = useMemo(() => {
    return simulateSignals(currentCandles, config, asset.symbol);
  }, [currentCandles, config, asset.symbol]);

  // Simulation playback loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setVisibleCount((prev) => {
          if (prev >= rawCandles.length) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 600);
    }
    return () => clearInterval(timer);
  }, [isPlaying, rawCandles.length]);

  // Chart dimensions & scaling math
  const chartHeight = 360;
  const chartWidth = 800;
  const padding = { top: 20, right: 70, bottom: 30, left: 10 };

  const { minPrice, maxPrice } = useMemo(() => {
    if (currentCandles.length === 0) return { minPrice: 0, maxPrice: 100 };
    let min = Infinity;
    let max = -Infinity;
    currentCandles.forEach((c) => {
      if (c.low < min) min = c.low;
      if (c.high > max) max = c.high;
    });
    const spread = max - min;
    return {
      minPrice: min - spread * 0.05,
      maxPrice: max + spread * 0.05,
    };
  }, [currentCandles]);

  const getY = (price: number) => {
    if (maxPrice === minPrice) return chartHeight / 2;
    const ratio = (price - minPrice) / (maxPrice - minPrice);
    return chartHeight - padding.bottom - ratio * (chartHeight - padding.top - padding.bottom);
  };

  const candleWidth = Math.max(3, (chartWidth - padding.left - padding.right) / currentCandles.length);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg">
      
      {/* Top Chart Toolbar */}
      <div className="bg-slate-950 p-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        
        {/* Symbol Selectors */}
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Asset:</span>
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
            {SYMBOL_ASSETS.map((s) => (
              <button
                key={s.symbol}
                onClick={() => {
                  setSelectedSymbol(s.symbol);
                  setVisibleCount(60);
                  setIsPlaying(false);
                }}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${
                  selectedSymbol === s.symbol
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s.symbol}
              </button>
            ))}
          </div>
        </div>

        {/* Playback Simulation Engine Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              isPlaying
                ? 'bg-amber-500 text-slate-950'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause Simulation' : 'Play Live Replay'}
          </button>

          <button
            onClick={() => {
              setVisibleCount((prev) => Math.min(rawCandles.length, prev + 1));
            }}
            disabled={visibleCount >= rawCandles.length}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg border border-slate-700/60 transition-colors"
            title="Step Next Bar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setVisibleCount(40);
              setIsPlaying(false);
            }}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700/60 transition-colors"
            title="Reset Simulation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800">
            Bar {visibleCount} / {rawCandles.length}
          </span>
        </div>
      </div>

      {/* Main Visual Chart Viewport */}
      <div className="relative flex-1 bg-slate-950 p-2 overflow-hidden">
        
        {/* On-Chart TradingView Style Live Dashboard Table */}
        {config.showDashboard && (
          <div
            className={`absolute z-20 bg-slate-950/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-3 text-xs shadow-2xl space-y-1.5 w-60 ${
              config.dashboardPosition === 'top_right'
                ? 'top-4 right-4'
                : config.dashboardPosition === 'top_left'
                ? 'top-4 left-4'
                : config.dashboardPosition === 'bottom_right'
                ? 'bottom-4 right-4'
                : 'bottom-4 left-4'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-1">
              <span className="font-bold text-slate-200 font-mono text-[11px]">
                {config.scriptTitle}
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold px-1.5 py-0.2 bg-emerald-500/10 rounded border border-emerald-500/20">
                LIVE TABLE
              </span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Total / Wins / Losses:</span>
              <span className="font-mono text-slate-100 font-bold">
                {stats.totalSignals} | <span className="text-emerald-400">{stats.wins}W</span> | <span className="text-rose-400">{stats.losses}L</span>
              </span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Win Rate %:</span>
              <span
                className={`font-mono font-bold ${
                  stats.winRate >= 55 ? 'text-emerald-400' : stats.winRate >= 40 ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                {stats.winRate}%
              </span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Average R:</span>
              <span className={`font-mono font-bold ${stats.avgR >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {stats.avgR >= 0 ? `+${stats.avgR}` : stats.avgR} R
              </span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Position Status:</span>
              <span
                className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${
                  stats.currentTradeStatus.includes('BUY')
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : stats.currentTradeStatus.includes('SELL')
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {stats.currentTradeStatus}
              </span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">HTF Bias ({config.htfTimeframe}m):</span>
              <span
                className={`font-mono font-bold ${
                  stats.currentHtfBias === 'BULLISH'
                    ? 'text-emerald-400'
                    : stats.currentHtfBias === 'BEARISH'
                    ? 'text-rose-400'
                    : 'text-amber-400'
                }`}
              >
                {stats.currentHtfBias}
              </span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Active Session:</span>
              <span className="font-mono text-cyan-400 font-medium">{stats.activeSession}</span>
            </div>
          </div>
        )}

        {/* SVG Chart Drawing */}
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-full overflow-visible select-none"
        >
          {/* Price Grid Lines & Axis */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const price = minPrice + (maxPrice - minPrice) * (1 - ratio);
            const y = getY(price);
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={chartWidth - padding.right}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <text
                  x={chartWidth - padding.right + 8}
                  y={y + 4}
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {price.toFixed(asset.basePrice < 10 ? 4 : 1)}
                </text>
              </g>
            );
          })}

          {/* Supertrend / Indicator Overlay Line */}
          {config.strategyLogic === 'supertrend_rsi' && (
            <polyline
              fill="none"
              stroke="#06b6d4"
              strokeWidth="1.5"
              strokeDasharray="2 2"
              points={currentCandles
                .map((c, i) => {
                  const x = padding.left + i * candleWidth + candleWidth / 2;
                  const y = getY(c.supertrend || c.close);
                  return `${x},${y}`;
                })
                .join(' ')}
            />
          )}

          {/* Candlesticks rendering */}
          {currentCandles.map((c, i) => {
            const x = padding.left + i * candleWidth;
            const isGreen = c.close >= c.open;
            const candleColor = isGreen ? '#22c55e' : '#f43f5e';

            const yOpen = getY(c.open);
            const yClose = getY(c.close);
            const yHigh = getY(c.high);
            const yLow = getY(c.low);

            const bodyTop = Math.min(yOpen, yClose);
            const bodyHeight = Math.max(1.5, Math.abs(yOpen - yClose));

            return (
              <g key={i} className="hover:opacity-80 transition-opacity">
                {/* Wick */}
                <line
                  x1={x + candleWidth / 2}
                  y1={yHigh}
                  x2={x + candleWidth / 2}
                  y2={yLow}
                  stroke={candleColor}
                  strokeWidth="1"
                />
                {/* Body */}
                <rect
                  x={x + 1}
                  y={bodyTop}
                  width={Math.max(1, candleWidth - 2)}
                  height={bodyHeight}
                  fill={candleColor}
                  rx="1"
                />
              </g>
            );
          })}

          {/* Render Signal Markers & Levels */}
          {signals.map((sig) => {
            const index = sig.barIndex;
            if (index >= currentCandles.length) return null;
            const candle = currentCandles[index];
            const x = padding.left + index * candleWidth + candleWidth / 2;

            const isBuy = sig.direction === 'BUY';
            const yEntry = getY(sig.entryPrice);
            const ySL = getY(sig.slPrice);
            const yTP1 = getY(sig.tp1Price);
            const yTP2 = getY(sig.tp2Price);
            const yTP3 = getY(sig.tp3Price);

            return (
              <g
                key={sig.id}
                className="cursor-pointer group"
                onClick={() => setSelectedSignal(sig)}
              >
                {/* Arrow Marker */}
                {isBuy ? (
                  <path
                    d={`M ${x - 6} ${getY(candle.low) + 18} L ${x + 6} ${getY(candle.low) + 18} L ${x} ${getY(candle.low) + 6} Z`}
                    fill="#22c55e"
                  />
                ) : (
                  <path
                    d={`M ${x - 6} ${getY(candle.high) - 18} L ${x + 6} ${getY(candle.high) - 18} L ${x} ${getY(candle.high) - 6} Z`}
                    fill="#f43f5e"
                  />
                )}

                {/* Score Pill */}
                <rect
                  x={x - 18}
                  y={isBuy ? getY(candle.low) + 20 : getY(candle.high) - 32}
                  width="36"
                  height="14"
                  rx="4"
                  fill={isBuy ? '#15803d' : '#be123c'}
                />
                <text
                  x={x}
                  y={isBuy ? getY(candle.low) + 30 : getY(candle.high) - 22}
                  fill="#ffffff"
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  {sig.confluenceScore}pts
                </text>

                {/* Target & Stop Projection Horizontal Lines */}
                <g opacity="0.85">
                  {/* Entry Line */}
                  <line x1={x} y1={yEntry} x2={chartWidth - padding.right} y2={yEntry} stroke="#3b82f6" strokeWidth="1" strokeDasharray="2 2" />
                  
                  {/* SL Line */}
                  <line x1={x} y1={ySL} x2={chartWidth - padding.right} y2={ySL} stroke="#f43f5e" strokeWidth="1.5" />
                  <text x={chartWidth - padding.right - 35} y={ySL - 3} fill="#f43f5e" fontSize="9" fontWeight="bold">SL</text>

                  {/* TP Lines */}
                  <line x1={x} y1={yTP1} x2={chartWidth - padding.right} y2={yTP1} stroke="#86efac" strokeWidth="1" />
                  <line x1={x} y1={yTP2} x2={chartWidth - padding.right} y2={yTP2} stroke="#4ade80" strokeWidth="1" />
                  <line x1={x} y1={yTP3} x2={chartWidth - padding.right} y2={yTP3} stroke="#22c55e" strokeWidth="1.5" />
                  <text x={chartWidth - padding.right - 35} y={yTP3 - 3} fill="#22c55e" fontSize="9" fontWeight="bold">TP3</text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Signal Inspector Modal */}
      {selectedSignal && (
        <div className="p-4 bg-slate-950 border-t border-slate-800 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-100 font-mono">
                TradingView Alert Payload string for {selectedSignal.direction} Signal ({selectedSignal.symbol})
              </h4>
            </div>
            <button
              onClick={() => setSelectedSignal(null)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Close Inspector ✕
            </button>
          </div>

          <pre className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto">
{`${config.customAlertPrefix} ${selectedSignal.direction} SIGNAL GENERATED
Symbol: ${selectedSignal.symbol}
Timeframe: 15m
Direction: ${selectedSignal.direction}
Entry: ${selectedSignal.entryPrice.toFixed(2)}
SL: ${selectedSignal.slPrice.toFixed(2)}
TP1: ${selectedSignal.tp1Price.toFixed(2)}
TP2: ${selectedSignal.tp2Price.toFixed(2)}
TP3: ${selectedSignal.tp3Price.toFixed(2)}
Risk:Reward: 1:${selectedSignal.riskReward}
HTF Bias: ${selectedSignal.htfBias}
Confluence Score: ${selectedSignal.confluenceScore}/100
Session: ${selectedSignal.sessionName}
Time: ${selectedSignal.time}`}
          </pre>
        </div>
      )}
    </div>
  );
};
