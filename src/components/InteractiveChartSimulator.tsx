import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Candlestick, 
  SignalEvent, 
  PineConfig, 
  TradeStyle,
  LivePriceTicker
} from '../types';
import { 
  SYMBOL_ASSETS, 
  generateCandlesticks, 
  simulateSignals 
} from '../data/mockMarketData';
import { livePriceService } from '../services/livePriceService';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  Bell, 
  Activity, 
  SlidersHorizontal,
  Sparkles,
  Zap,
  TrendingUp,
  Globe,
  ShieldAlert,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Maximize2
} from 'lucide-react';

interface InteractiveChartSimulatorProps {
  config: PineConfig;
  onConfigChange?: (newConfig: PineConfig) => void;
}

export const InteractiveChartSimulator: React.FC<InteractiveChartSimulatorProps> = ({ config, onConfigChange }) => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSD');
  const [isPlaying, setIsPlaying] = useState(false);
  const [visibleCount, setVisibleCount] = useState(60);
  const [selectedSignal, setSelectedSignal] = useState<SignalEvent | null>(null);
  
  // Mode: 'replay' or 'interactive_rr'
  const [chartMode, setChartMode] = useState<'replay' | 'interactive_rr'>('interactive_rr');

  // Trade Style state
  const activeTradeStyle = config.tradeStyle || 'day';

  // Live Ticker state
  const [liveTickers, setLiveTickers] = useState<Record<string, LivePriceTicker>>({});
  
  useEffect(() => {
    const unsubscribe = livePriceService.subscribe((data) => {
      setLiveTickers(data);
    });
    return unsubscribe;
  }, []);

  const asset = SYMBOL_ASSETS.find((a) => a.symbol === selectedSymbol) || SYMBOL_ASSETS[0];
  const currentLiveTicker = liveTickers[selectedSymbol];

  // Generate candles
  const rawCandles = useMemo(() => {
    return generateCandlesticks(asset, 120);
  }, [asset, currentLiveTicker?.price]);

  const currentCandles = useMemo(() => {
    return rawCandles.slice(0, visibleCount);
  }, [rawCandles, visibleCount]);

  // Simulation engine signals & stats
  const { signals, stats } = useMemo(() => {
    return simulateSignals(currentCandles, config, asset.symbol);
  }, [currentCandles, config, asset.symbol]);

  // Interactive Drag & Drop R:R tool state
  const lastPrice = currentCandles.length > 0 ? currentCandles[currentCandles.length - 1].close : asset.basePrice;
  
  const [rrDirection, setRrDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [rrEntry, setRrEntry] = useState<number>(lastPrice);
  const [rrSL, setRrSL] = useState<number>(lastPrice * 0.985);
  const [rrTP3, setRrTP3] = useState<number>(lastPrice * 1.045);
  const [accountSize, setAccountSize] = useState<number>(10000);
  const [riskPercent, setRiskPercent] = useState<number>(1.0);

  // Sync RR entry when symbol changes
  useEffect(() => {
    const price = currentLiveTicker?.price || asset.basePrice;
    setRrEntry(price);
    if (rrDirection === 'BUY') {
      setRrSL(price * (activeTradeStyle === 'scalp' ? 0.993 : activeTradeStyle === 'swing' ? 0.96 : 0.985));
      setRrTP3(price * (activeTradeStyle === 'scalp' ? 1.018 : activeTradeStyle === 'swing' ? 1.10 : 1.045));
    } else {
      setRrSL(price * (activeTradeStyle === 'scalp' ? 1.007 : activeTradeStyle === 'swing' ? 1.04 : 1.015));
      setRrTP3(price * (activeTradeStyle === 'scalp' ? 0.982 : activeTradeStyle === 'swing' ? 0.90 : 0.955));
    }
  }, [selectedSymbol, activeTradeStyle, rrDirection]);

  // Drag state
  const [draggingHandle, setDraggingHandle] = useState<'entry' | 'sl' | 'tp' | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Playback simulation loop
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
  const chartHeight = 380;
  const chartWidth = 840;
  const padding = { top: 30, right: 80, bottom: 35, left: 15 };

  const { minPrice, maxPrice } = useMemo(() => {
    if (currentCandles.length === 0) return { minPrice: 0, maxPrice: 100 };
    let min = Infinity;
    let max = -Infinity;
    currentCandles.forEach((c) => {
      if (c.low < min) min = c.low;
      if (c.high > max) max = c.high;
    });
    // Include interactive RR levels in bounds
    if (chartMode === 'interactive_rr') {
      min = Math.min(min, rrEntry, rrSL, rrTP3);
      max = Math.max(max, rrEntry, rrSL, rrTP3);
    }
    const spread = max - min || 10;
    return {
      minPrice: min - spread * 0.08,
      maxPrice: max + spread * 0.08,
    };
  }, [currentCandles, chartMode, rrEntry, rrSL, rrTP3]);

  const getY = (price: number) => {
    if (maxPrice === minPrice) return chartHeight / 2;
    const ratio = (price - minPrice) / (maxPrice - minPrice);
    return chartHeight - padding.bottom - ratio * (chartHeight - padding.top - padding.bottom);
  };

  const getPriceFromY = (y: number) => {
    const usableHeight = chartHeight - padding.top - padding.bottom;
    const ratio = (chartHeight - padding.bottom - y) / usableHeight;
    return minPrice + ratio * (maxPrice - minPrice);
  };

  const candleWidth = Math.max(3, (chartWidth - padding.left - padding.right) / currentCandles.length);

  // Dragging event handlers
  const handlePointerDown = (handle: 'entry' | 'sl' | 'tp', e: React.PointerEvent) => {
    e.preventDefault();
    setDraggingHandle(handle);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingHandle || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clientY = e.clientY - rect.top;
    const svgY = (clientY / rect.height) * chartHeight;
    const clampedY = Math.max(padding.top, Math.min(chartHeight - padding.bottom, svgY));
    const newPrice = getPriceFromY(clampedY);

    const decimals = asset.basePrice < 10 ? 4 : 2;
    const formattedPrice = parseFloat(newPrice.toFixed(decimals));

    if (draggingHandle === 'entry') setRrEntry(formattedPrice);
    else if (draggingHandle === 'sl') setRrSL(formattedPrice);
    else if (draggingHandle === 'tp') setRrTP3(formattedPrice);
  };

  const handlePointerUp = () => {
    setDraggingHandle(null);
  };

  // RR calculations
  const riskDist = Math.abs(rrEntry - rrSL);
  const rewardDist = Math.abs(rrTP3 - rrEntry);
  const calcRR = riskDist > 0 ? parseFloat((rewardDist / riskDist).toFixed(2)) : 0;
  
  const dollarRisk = (accountSize * riskPercent) / 100;
  const positionSizeUnits = riskDist > 0 ? parseFloat((dollarRisk / riskDist).toFixed(asset.basePrice > 1000 ? 4 : 2)) : 0;
  const dollarRewardTp3 = parseFloat((positionSizeUnits * rewardDist).toFixed(2));
  const dollarRewardTp1 = parseFloat((dollarRewardTp3 * 0.33).toFixed(2));
  const dollarRewardTp2 = parseFloat((dollarRewardTp3 * 0.66).toFixed(2));

  // Calculated TP1 & TP2 prices
  const calcTp1 = rrDirection === 'BUY' ? rrEntry + riskDist * 1.2 : rrEntry - riskDist * 1.2;
  const calcTp2 = rrDirection === 'BUY' ? rrEntry + riskDist * 2.2 : rrEntry - riskDist * 2.2;

  // Estimated Win Probability
  const winProb = Math.min(88, Math.max(35, Math.round(72 - (calcRR - 1.5) * 8)));

  const handleTradeStyleChange = (style: TradeStyle) => {
    if (onConfigChange) {
      onConfigChange({ ...config, tradeStyle: style });
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg">
      
      {/* Top Chart Control Toolbar */}
      <div className="bg-slate-950 p-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        
        {/* Symbol Selectors & Live Price Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Asset:</span>
          </div>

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

          {/* Real Live Price TV / MT5 Synchronization Indicator */}
          {currentLiveTicker && (
            <div className="hidden md:flex items-center gap-2 bg-slate-900/90 px-3 py-1 rounded-lg border border-emerald-500/30 text-xs font-mono">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-slate-300 font-bold">{currentLiveTicker.price.toFixed(asset.basePrice < 10 ? 4 : 2)}</span>
              <span className={`text-[10px] font-bold ${currentLiveTicker.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {currentLiveTicker.change24h >= 0 ? '+' : ''}{currentLiveTicker.change24h}%
              </span>
              <span className="text-[10px] text-slate-500 border-l border-slate-800 pl-2">
                Bid/Ask: {currentLiveTicker.bid} / {currentLiveTicker.ask}
              </span>
            </div>
          )}
        </div>

        {/* Trade Style Selector (Scalp / Day Trade / Swing) */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Style:</span>
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
            {(['scalp', 'day', 'swing'] as TradeStyle[]).map((st) => (
              <button
                key={st}
                onClick={() => handleTradeStyleChange(st)}
                className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase transition-all ${
                  activeTradeStyle === st
                    ? st === 'scalp'
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : st === 'swing'
                      ? 'bg-purple-500 text-white shadow'
                      : 'bg-cyan-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {st === 'scalp' ? '⚡ Scalp (5m)' : st === 'day' ? '📈 Day (15m)' : '🌊 Swing (4h)'}
              </button>
            ))}
          </div>

          {/* Mode Switcher */}
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 ml-1">
            <button
              onClick={() => setChartMode('interactive_rr')}
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                chartMode === 'interactive_rr'
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              Interactive R:R
            </button>
            <button
              onClick={() => setChartMode('replay')}
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                chartMode === 'replay'
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Play className="w-3 h-3" />
              Signal Replay
            </button>
          </div>
        </div>
      </div>

      {/* Interactive R:R Tool Setup Bar */}
      {chartMode === 'interactive_rr' && (
        <div className="bg-slate-950/80 px-4 py-2.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold uppercase">Direction:</span>
            <button
              onClick={() => setRrDirection('BUY')}
              className={`px-3 py-1 rounded font-bold text-xs transition-all ${
                rrDirection === 'BUY' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-400'
              }`}
            >
              BUY / LONG
            </button>
            <button
              onClick={() => setRrDirection('SELL')}
              className={`px-3 py-1 rounded font-bold text-xs transition-all ${
                rrDirection === 'SELL' ? 'bg-rose-500 text-slate-950' : 'bg-slate-900 text-slate-400'
              }`}
            >
              SELL / SHORT
            </button>
          </div>

          {/* Account Sizing Calculator Inputs */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded border border-slate-800">
              <span className="text-slate-400 font-bold">Account:</span>
              <span className="text-slate-200 font-bold">$</span>
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(Number(e.target.value) || 1000)}
                className="w-16 bg-transparent text-emerald-400 font-bold focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded border border-slate-800">
              <span className="text-slate-400 font-bold">Risk %:</span>
              <input
                type="number"
                step="0.5"
                value={riskPercent}
                onChange={(e) => setRiskPercent(Number(e.target.value) || 1)}
                className="w-10 bg-transparent text-emerald-400 font-bold focus:outline-none"
              />
              <span className="text-slate-400">%</span>
            </div>

            <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1 rounded border border-slate-800">
              <span className="text-slate-400">Position Size:</span>
              <span className="text-cyan-400 font-bold">{positionSizeUnits} units</span>
            </div>

            <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded border border-emerald-500/30">
              <span className="text-slate-300 font-bold">R:R Ratio:</span>
              <span className="text-emerald-400 font-bold text-sm">1 : {calcRR}</span>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded border border-slate-800">
              <span className="text-slate-400">Potential Profit:</span>
              <span className="text-emerald-400 font-bold">+${dollarRewardTp3}</span>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded border border-slate-800">
              <span className="text-slate-400">Max Loss:</span>
              <span className="text-rose-400 font-bold">-${dollarRisk}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Chart Canvas Viewport */}
      <div className="relative flex-1 bg-slate-950 p-2 overflow-hidden select-none">
        
        {/* On-Chart Live Dashboard Stats Panel */}
        {config.showDashboard && (
          <div
            className={`absolute z-20 bg-slate-950/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-3 text-xs shadow-2xl space-y-1.5 w-64 ${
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
              <span className="font-bold text-slate-100 font-mono text-[11px]">
                {config.scriptTitle}
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold px-1.5 py-0.2 bg-emerald-500/10 rounded border border-emerald-500/20">
                LIVE METRICS
              </span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Overall Win Rate:</span>
              <span className="font-mono text-emerald-400 font-bold text-xs">{stats.winRate}%</span>
            </div>

            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 pt-0.5 border-t border-slate-800/60">
              <span>⚡ Scalp Win Rate:</span>
              <span className="text-amber-400 font-bold">{stats.winRateScalp}%</span>
            </div>

            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span>📈 Day Trade Win Rate:</span>
              <span className="text-cyan-400 font-bold">{stats.winRateDay}%</span>
            </div>

            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span>🌊 Swing Trade Win Rate:</span>
              <span className="text-purple-400 font-bold">{stats.winRateSwing}%</span>
            </div>

            <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-800">
              <span className="text-slate-400">Profit Factor:</span>
              <span className="font-mono text-emerald-400 font-bold">{stats.profitFactor}x</span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Total Realized Gain:</span>
              <span className="font-mono text-emerald-400 font-bold">+{stats.totalRGained} R</span>
            </div>

            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Active Session:</span>
              <span className="font-mono text-cyan-400 font-medium">{stats.activeSession}</span>
            </div>
          </div>
        )}

        {/* SVG Chart */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-full overflow-visible"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {/* Price Grid Lines */}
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

          {/* Interactive R:R Zone Shading in 'interactive_rr' mode */}
          {chartMode === 'interactive_rr' && (
            <g>
              {/* Profit Zone (Green) */}
              <rect
                x={padding.left}
                y={Math.min(getY(rrEntry), getY(rrTP3))}
                width={chartWidth - padding.left - padding.right}
                height={Math.abs(getY(rrTP3) - getY(rrEntry))}
                fill="#22c55e"
                fillOpacity="0.12"
              />

              {/* Loss Zone (Red) */}
              <rect
                x={padding.left}
                y={Math.min(getY(rrEntry), getY(rrSL))}
                width={chartWidth - padding.left - padding.right}
                height={Math.abs(getY(rrSL) - getY(rrEntry))}
                fill="#f43f5e"
                fillOpacity="0.12"
              />

              {/* Intermediate TP1 & TP2 Lines */}
              <line
                x1={padding.left}
                y1={getY(calcTp1)}
                x2={chartWidth - padding.right}
                y2={getY(calcTp1)}
                stroke="#86efac"
                strokeWidth="1"
                strokeDasharray="4 2"
              />
              <text x={chartWidth - padding.right - 80} y={getY(calcTp1) - 3} fill="#86efac" fontSize="9" fontWeight="bold">
                TP1: {calcTp1.toFixed(asset.basePrice < 10 ? 4 : 2)} (+${dollarRewardTp1})
              </text>

              <line
                x1={padding.left}
                y1={getY(calcTp2)}
                x2={chartWidth - padding.right}
                y2={getY(calcTp2)}
                stroke="#4ade80"
                strokeWidth="1"
                strokeDasharray="4 2"
              />
              <text x={chartWidth - padding.right - 80} y={getY(calcTp2) - 3} fill="#4ade80" fontSize="9" fontWeight="bold">
                TP2: {calcTp2.toFixed(asset.basePrice < 10 ? 4 : 2)} (+${dollarRewardTp2})
              </text>

              {/* Draggable Entry Line */}
              <g className="cursor-row-resize" onPointerDown={(e) => handlePointerDown('entry', e)}>
                <line
                  x1={padding.left}
                  y1={getY(rrEntry)}
                  x2={chartWidth - padding.right}
                  y2={getY(rrEntry)}
                  stroke="#3b82f6"
                  strokeWidth="2"
                />
                <rect
                  x={padding.left + 10}
                  y={getY(rrEntry) - 10}
                  width="150"
                  height="20"
                  rx="4"
                  fill="#1d4ed8"
                />
                <text x={padding.left + 18} y={getY(rrEntry) + 4} fill="#ffffff" fontSize="10" fontWeight="bold">
                  ENTRY: {rrEntry.toFixed(asset.basePrice < 10 ? 4 : 2)} (Drag)
                </text>
              </g>

              {/* Draggable SL Line */}
              <g className="cursor-row-resize" onPointerDown={(e) => handlePointerDown('sl', e)}>
                <line
                  x1={padding.left}
                  y1={getY(rrSL)}
                  x2={chartWidth - padding.right}
                  y2={getY(rrSL)}
                  stroke="#f43f5e"
                  strokeWidth="2"
                />
                <rect
                  x={padding.left + 10}
                  y={getY(rrSL) - 10}
                  width="180"
                  height="20"
                  rx="4"
                  fill="#be123c"
                />
                <text x={padding.left + 18} y={getY(rrSL) + 4} fill="#ffffff" fontSize="10" fontWeight="bold">
                  SL: {rrSL.toFixed(asset.basePrice < 10 ? 4 : 2)} (-${dollarRisk})
                </text>
              </g>

              {/* Draggable TP3 Target Line */}
              <g className="cursor-row-resize" onPointerDown={(e) => handlePointerDown('tp', e)}>
                <line
                  x1={padding.left}
                  y1={getY(rrTP3)}
                  x2={chartWidth - padding.right}
                  y2={getY(rrTP3)}
                  stroke="#22c55e"
                  strokeWidth="2.5"
                />
                <rect
                  x={padding.left + 10}
                  y={getY(rrTP3) - 10}
                  width="200"
                  height="20"
                  rx="4"
                  fill="#15803d"
                />
                <text x={padding.left + 18} y={getY(rrTP3) + 4} fill="#ffffff" fontSize="10" fontWeight="bold">
                  TP3 TARGET: {rrTP3.toFixed(asset.basePrice < 10 ? 4 : 2)} (+${dollarRewardTp3})
                </text>
              </g>
            </g>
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
                <line
                  x1={x + candleWidth / 2}
                  y1={yHigh}
                  x2={x + candleWidth / 2}
                  y2={yLow}
                  stroke={candleColor}
                  strokeWidth="1"
                />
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

          {/* Replay Signal Markers */}
          {chartMode === 'replay' && signals.map((sig) => {
            const index = sig.barIndex;
            if (index >= currentCandles.length) return null;
            const candle = currentCandles[index];
            const x = padding.left + index * candleWidth + candleWidth / 2;

            const isBuy = sig.direction === 'BUY';
            const yEntry = getY(sig.entryPrice);
            const ySL = getY(sig.slPrice);
            const yTP3 = getY(sig.tp3Price);

            return (
              <g
                key={sig.id}
                className="cursor-pointer group"
                onClick={() => setSelectedSignal(sig)}
              >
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
                >
                  {sig.confluenceScore}pts
                </text>

                <g opacity="0.85">
                  <line x1={x} y1={yEntry} x2={chartWidth - padding.right} y2={yEntry} stroke="#3b82f6" strokeWidth="1" strokeDasharray="2 2" />
                  <line x1={x} y1={ySL} x2={chartWidth - padding.right} y2={ySL} stroke="#f43f5e" strokeWidth="1.5" />
                  <line x1={x} y1={yTP3} x2={chartWidth - padding.right} y2={yTP3} stroke="#22c55e" strokeWidth="1.5" />
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Gemini AI Multi-Source Grounding Research Panel */}
      {selectedSignal && selectedSignal.aiAnalysis && (
        <div className="p-4 bg-slate-950 border-t border-slate-800 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-100 font-mono flex items-center gap-2">
                Gemini Multi-Source Grounded AI Analysis — {selectedSignal.symbol} ({selectedSignal.tradeStyle.toUpperCase()})
              </h4>
            </div>
            <button
              onClick={() => setSelectedSignal(null)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Close Analysis ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 font-bold block mb-1">Grounded Rationale</span>
              <p className="text-slate-200 leading-relaxed font-sans">{selectedSignal.aiAnalysis.rationale}</p>
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-emerald-400 font-bold block mb-1">Bullish Confluence Drivers</span>
              <ul className="list-disc list-inside text-slate-300 space-y-1">
                {selectedSignal.aiAnalysis.bullishDrivers.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-cyan-400 font-bold block mb-1">Multi-Source Information Context</span>
              <div className="space-y-1 text-slate-300">
                {selectedSignal.aiAnalysis.sources.map((s, i) => (
                  <div key={i} className="flex items-center gap-1.5 font-mono text-[11px]">
                    <Globe className="w-3 h-3 text-slate-500" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

