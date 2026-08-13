import React, { useState, useEffect, useMemo } from 'react';
import { DbSignalRecord, signalDatabaseService } from '../services/signalDatabaseService';
import { livePriceService } from '../services/livePriceService';
import { LivePriceTicker, TradeStyle } from '../types';
import { TradeJournalEditor } from './TradeJournalEditor';
import { 
  Database, 
  Search, 
  Filter, 
  RefreshCw, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  DollarSign, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle2, 
  XCircle, 
  Activity, 
  SlidersHorizontal, 
  Terminal, 
  ChevronDown, 
  ChevronUp, 
  Trash2, 
  PlusCircle, 
  Layers, 
  Zap,
  Wallet,
  Calculator,
  BookOpen,
  Star,
  Paperclip,
  FileText
} from 'lucide-react';

export const SignalHistoryTable: React.FC = () => {
  const [signals, setSignals] = useState<DbSignalRecord[]>([]);
  const [liveTickers, setLiveTickers] = useState<Record<string, LivePriceTicker>>({});
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('ALL');
  const [selectedTradeStyle, setSelectedTradeStyle] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedDirection, setSelectedDirection] = useState<string>('ALL');
  const [minScore, setMinScore] = useState<number>(0);
  
  // SQL Terminal Mode Toggle
  const [showSqlConsole, setShowSqlConsole] = useState<boolean>(false);
  const [customSqlQuery, setCustomSqlQuery] = useState<string>('SELECT * FROM signals WHERE status = "WIN" ORDER BY pnl_dollars DESC;');
  const [sqlMessage, setSqlMessage] = useState<string | null>(null);

  // Expanded Row State
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [rowDrawerTabs, setRowDrawerTabs] = useState<Record<string, 'details' | 'journal'>>({});

  // Load signals from SQLite service
  const loadSignals = () => {
    setSignals(signalDatabaseService.getAllSignals());
  };

  useEffect(() => {
    loadSignals();
    // Subscribe to real-time live price updates (Binance & TV/MT5)
    const unsubscribe = livePriceService.subscribe((tickers) => {
      setLiveTickers(tickers);
    });
    return unsubscribe;
  }, []);

  // Filtered Signals computation
  const filteredSignals = useMemo(() => {
    return signals.filter((sig) => {
      const matchSearch = 
        sig.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sig.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sig.aiRationale.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchSymbol = selectedSymbol === 'ALL' || sig.symbol === selectedSymbol;
      const matchStyle = selectedTradeStyle === 'ALL' || sig.tradeStyle === selectedTradeStyle;
      const matchStatus = selectedStatus === 'ALL' || 
        (selectedStatus === 'WIN' && (sig.status === 'WIN' || sig.status.includes('TP'))) ||
        (selectedStatus === 'LOSS' && (sig.status === 'LOSS' || sig.status.includes('SL'))) ||
        (selectedStatus === 'OPEN' && sig.status === 'OPEN');
      const matchDirection = selectedDirection === 'ALL' || sig.direction === selectedDirection;
      const matchScore = sig.confluenceScore >= minScore;

      return matchSearch && matchSymbol && matchStyle && matchStatus && matchDirection && matchScore;
    });
  }, [signals, searchQuery, selectedSymbol, selectedTradeStyle, selectedStatus, selectedDirection, minScore]);

  // Custom Capital Simulator state
  const [showAccountSimulator, setShowAccountSimulator] = useState<boolean>(true);
  const [customAccountSize, setCustomAccountSize] = useState<number>(50000);
  const [customRiskPct, setCustomRiskPct] = useState<number>(1.0);

  // Custom Account Size calculations
  const riskPerTradeDollars = useMemo(() => {
    return (customAccountSize * customRiskPct) / 100;
  }, [customAccountSize, customRiskPct]);

  const simStats = useMemo(() => {
    if (filteredSignals.length === 0) {
      return {
        totalNetPnLDollars: 0,
        totalROI: 0,
        endingBalance: customAccountSize,
        bestWinDollars: 0,
        worstLossDollars: 0,
        avgWinDollars: 0,
        avgLossDollars: 0,
      };
    }

    let totalNetPnLDollars = 0;
    let bestWinDollars = 0;
    let worstLossDollars = 0;
    let winCount = 0;
    let winSum = 0;
    let lossCount = 0;
    let lossSum = 0;

    filteredSignals.forEach((sig) => {
      const pnlForSig = sig.pnlR * riskPerTradeDollars;
      totalNetPnLDollars += pnlForSig;

      if (pnlForSig > bestWinDollars) bestWinDollars = pnlForSig;
      if (pnlForSig < worstLossDollars) worstLossDollars = pnlForSig;

      if (pnlForSig > 0) {
        winCount++;
        winSum += pnlForSig;
      } else if (pnlForSig < 0) {
        lossCount++;
        lossSum += Math.abs(pnlForSig);
      }
    });

    const totalROI = customAccountSize > 0 ? (totalNetPnLDollars / customAccountSize) * 100 : 0;
    const endingBalance = customAccountSize + totalNetPnLDollars;
    const avgWinDollars = winCount > 0 ? winSum / winCount : 0;
    const avgLossDollars = lossCount > 0 ? lossSum / lossCount : 0;

    return {
      totalNetPnLDollars,
      totalROI,
      endingBalance,
      bestWinDollars,
      worstLossDollars,
      avgWinDollars,
      avgLossDollars,
    };
  }, [filteredSignals, customAccountSize, riskPerTradeDollars]);

  // Aggregate Performance Metrics
  const stats = useMemo(() => {
    const total = filteredSignals.length;
    if (total === 0) {
      return { total: 0, wins: 0, losses: 0, open: 0, winRate: 0, profitFactor: 0, netPnl: 0, netR: 0, avgDurationMins: 0 };
    }

    const wins = filteredSignals.filter(s => s.status === 'WIN' || s.status.includes('TP')).length;
    const losses = filteredSignals.filter(s => s.status === 'LOSS' || s.status.includes('SL')).length;
    const open = filteredSignals.filter(s => s.status === 'OPEN').length;
    
    const winRate = total > 0 ? parseFloat(((wins / (wins + losses || 1)) * 100).toFixed(1)) : 0;

    let grossProfit = 0;
    let grossLoss = 0;
    let netPnl = 0;
    let netR = 0;
    let totalMins = 0;

    filteredSignals.forEach(s => {
      netPnl += s.pnlDollars;
      netR += s.pnlR;
      totalMins += s.durationMinutes;

      if (s.pnlDollars > 0) grossProfit += s.pnlDollars;
      else grossLoss += Math.abs(s.pnlDollars);
    });

    const profitFactor = grossLoss > 0 ? parseFloat((grossProfit / grossLoss).toFixed(2)) : parseFloat(grossProfit.toFixed(2));
    const avgDurationMins = Math.round(totalMins / total);

    return { total, wins, losses, open, winRate, profitFactor, netPnl, netR, avgDurationMins };
  }, [filteredSignals]);

  // Handle SQL Console Query execution
  const handleExecuteSql = () => {
    try {
      const res = signalDatabaseService.querySql(customSqlQuery);
      setSignals(res);
      setSqlMessage(`SQL Executed successfully! Returned ${res.length} rows.`);
    } catch (err: any) {
      setSqlMessage(`SQL Execution Error: ${err.message}`);
    }
  };

  // CSV Export
  const handleExportCsv = () => {
    const headers = ['ID', 'Timestamp', 'Symbol', 'Style', 'Direction', 'EntryPrice', 'SL', 'TP3', 'ExitPrice', 'Status', 'DurationMins', 'PnLDollars', 'PnLR', 'ConfluenceScore'];
    const rows = filteredSignals.map(s => [
      s.id,
      new Date(s.timestamp).toISOString(),
      s.symbol,
      s.tradeStyle,
      s.direction,
      s.entryPrice,
      s.slPrice,
      s.tp3Price,
      s.exitPrice || '',
      s.status,
      s.durationMinutes,
      s.pnlDollars,
      s.pnlR,
      s.confluenceScore
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sqlite_signal_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Database Seed Reset
  const handleResetSeed = () => {
    const fresh = signalDatabaseService.resetSeedData();
    setSignals(fresh);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-emerald-500 p-0.5 shadow-lg shadow-indigo-950/50">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Database className="w-6 h-6 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Quantitative Signal History & Capital Simulator
                </h2>
                <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full font-mono">
                  LIVE SYNCED
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Real-time log of all quantitative signals synchronized with live market feeds, win/loss duration tracking, and Gemini AI rationale.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAccountSimulator(!showAccountSimulator)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                showAccountSimulator 
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md' 
                  : 'bg-slate-800 hover:bg-slate-700 text-indigo-300 border-indigo-500/30'
              }`}
            >
              <Wallet className="w-4 h-4" />
              {showAccountSimulator ? 'Hide Capital Simulator' : 'Custom Capital Simulator'}
            </button>

            <button
              onClick={() => setShowSqlConsole(!showSqlConsole)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                showSqlConsole 
                  ? 'bg-purple-600 text-white border-purple-500 shadow-md' 
                  : 'bg-slate-800 hover:bg-slate-700 text-purple-300 border-purple-500/30'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {showSqlConsole ? 'Hide Query Bar' : 'Advanced Query Bar'}
            </button>

            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg text-xs font-bold border border-emerald-500/30 transition-all"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>

            <button
              onClick={handleResetSeed}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold border border-slate-700 transition-all"
              title="Reset sample signal log"
            >
              <RefreshCw className="w-4 h-4" />
              Reset Signals
            </button>
          </div>
        </div>

        {/* Live Market Price Tickers Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-3 text-xs font-mono">
          <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            Live Market Feeds (Binance / TV / MT5):
          </span>

          {(Object.values(liveTickers) as LivePriceTicker[]).map((ticker) => (
            <div 
              key={ticker.symbol} 
              className="flex items-center gap-1.5 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800/90 shadow-inner"
            >
              <span className="text-slate-300 font-bold">{ticker.symbol}</span>
              <span className="text-slate-100 font-bold">{ticker.price.toFixed(ticker.price < 10 ? 4 : 2)}</span>
              <span className={`text-[10px] font-bold ${ticker.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {ticker.change24h >= 0 ? '+' : ''}{ticker.change24h}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* SQL Terminal Console (Expandable) */}
      {showSqlConsole && (
        <div className="bg-slate-950 border border-purple-500/30 rounded-xl p-4 shadow-xl space-y-3 animate-in slide-in-from-top duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-bold text-purple-200 font-mono">SQLite Command Console</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">SQLite v3.42 WebAssembly Engine</span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customSqlQuery}
              onChange={(e) => setCustomSqlQuery(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-purple-300 focus:outline-none focus:border-purple-500"
              placeholder="SELECT * FROM signals WHERE status = 'WIN';"
            />
            <button
              onClick={handleExecuteSql}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-lg transition-colors font-mono"
            >
              Execute
            </button>
            <button
              onClick={loadSignals}
              className="px-3 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-lg transition-colors"
            >
              Reset Filter
            </button>
          </div>

          {sqlMessage && (
            <div className="text-xs font-mono p-2 rounded bg-purple-950/40 text-purple-300 border border-purple-800/40">
              {sqlMessage}
            </div>
          )}
        </div>
      )}

      {/* Main Grid Layout containing Main Content and Optional Side Capital Simulator Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left / Main Section */}
        <div className={showAccountSimulator ? "lg:col-span-8 space-y-6" : "lg:col-span-12 space-y-6"}>
          
          {/* KPI Performance Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Total Signals</span>
          <div className="text-xl font-bold font-mono text-white">{stats.total}</div>
          <span className="text-[10px] text-slate-500">{stats.open} Open Active</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Win Rate</span>
          <div className={`text-xl font-bold font-mono ${stats.winRate >= 55 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {stats.winRate}%
          </div>
          <span className="text-[10px] text-slate-500">{stats.wins} Wins / {stats.losses} Losses</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Profit Factor</span>
          <div className="text-xl font-bold font-mono text-emerald-400">{stats.profitFactor}x</div>
          <span className="text-[10px] text-emerald-500 font-semibold">Institutional Grade</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Net Realized PnL</span>
          <div className={`text-xl font-bold font-mono ${stats.netPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {stats.netPnl >= 0 ? '+' : ''}${stats.netPnl.toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-400">{stats.netR >= 0 ? '+' : ''}{stats.netR} R Multiplier</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Avg Duration</span>
          <div className="text-xl font-bold font-mono text-cyan-400">
            {stats.avgDurationMins >= 60 
              ? `${Math.floor(stats.avgDurationMins / 60)}h ${stats.avgDurationMins % 60}m` 
              : `${stats.avgDurationMins} mins`}
          </div>
          <span className="text-[10px] text-slate-500">Execution Speed</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Database Rows</span>
          <div className="text-xl font-bold font-mono text-purple-400">{signals.length}</div>
          <span className="text-[10px] text-purple-400/80">SQLite Table Log</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-indigo-400" />
            Signal Search & Multi-Timeframe Filter Bar
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            Showing <strong className="text-white">{filteredSignals.length}</strong> of {signals.length} Signals
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
          
          {/* Text Search Input */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Symbol (BTC, EUR...), ID or AI Rationale..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs font-medium text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Symbol Filter */}
          <div>
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="ALL">All Assets</option>
              <option value="BTCUSD">BTCUSD (Bitcoin)</option>
              <option value="ETHUSD">ETHUSD (Ethereum)</option>
              <option value="SOLUSD">SOLUSD (Solana)</option>
              <option value="EURUSD">EURUSD (Forex Euro)</option>
              <option value="GBPUSD">GBPUSD (Forex Cable)</option>
              <option value="XAUUSD">XAUUSD (Gold Spot)</option>
              <option value="NVDA">NVDA (Nvidia Corp)</option>
            </select>
          </div>

          {/* Timeframe / Trade Style Filter */}
          <div>
            <select
              value={selectedTradeStyle}
              onChange={(e) => setSelectedTradeStyle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="ALL">All Timeframes</option>
              <option value="scalp">⚡ Scalp (5m Timeframe)</option>
              <option value="day">📈 Day Trade (15m Timeframe)</option>
              <option value="swing">🌊 Swing (4h Timeframe)</option>
            </select>
          </div>

          {/* Status Filter (Win, Loss, Active) */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="ALL">All Statuses</option>
              <option value="WIN">🎯 Win Signals</option>
              <option value="LOSS">🛑 Loss Signals</option>
              <option value="OPEN">⏳ Active Open</option>
            </select>
          </div>

          {/* Order Direction Filter */}
          <div>
            <select
              value={selectedDirection}
              onChange={(e) => setSelectedDirection(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="ALL">All Orders (BUY & SELL)</option>
              <option value="BUY">🟢 BUY / LONG</option>
              <option value="SELL">🔴 SELL / SHORT</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Signal History Data Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 text-[11px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <th className="py-3.5 px-4">Signal ID / Time</th>
                <th className="py-3.5 px-4">Asset & Timeframe</th>
                <th className="py-3.5 px-4">Direction</th>
                <th className="py-3.5 px-4">Entry Price</th>
                <th className="py-3.5 px-4">Live Market Price</th>
                <th className="py-3.5 px-4">SL / TP Targets</th>
                <th className="py-3.5 px-4">Status Badge</th>
                <th className="py-3.5 px-4">Duration</th>
                <th className="py-3.5 px-4 text-right">Realized PnL</th>
                <th className="py-3.5 px-4 text-center">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-xs font-mono">
              {filteredSignals.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500 font-sans">
                    <Database className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    No signals found matching your search and timeframe filters.
                  </td>
                </tr>
              ) : (
                filteredSignals.map((sig) => {
                  const isBuy = sig.direction === 'BUY';
                  const liveTicker = liveTickers[sig.symbol];
                  const currentLivePrice = liveTicker ? liveTicker.price : sig.entryPrice;

                  // Price difference against live market
                  const priceDiff = currentLivePrice - sig.entryPrice;
                  const priceDiffPct = sig.entryPrice > 0 ? (priceDiff / sig.entryPrice) * 100 : 0;
                  const isFloatingProfit = isBuy ? priceDiff >= 0 : priceDiff <= 0;

                  const isWin = sig.status === 'WIN' || sig.status.includes('TP');
                  const isOpen = sig.status === 'OPEN';
                  const isExpanded = expandedRowId === sig.id;

                  return (
                    <React.Fragment key={sig.id}>
                      <tr 
                        className={`hover:bg-slate-800/50 transition-colors ${
                          isExpanded ? 'bg-slate-800/40' : ''
                        }`}
                      >
                        {/* Signal ID & Time */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-200 block">{sig.id}</span>
                            {sig.journal ? (
                              <span 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedRowId(sig.id);
                                  setRowDrawerTabs(prev => ({ ...prev, [sig.id]: 'journal' }));
                                }}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded text-[9px] font-bold cursor-pointer hover:bg-purple-500/30 transition-colors"
                                title="Journal Entry Attached - Click to view"
                              >
                                <BookOpen className="w-3 h-3 text-purple-400" />
                                {sig.journal.screenshots?.length ? `${sig.journal.screenshots.length}📷` : ''}
                                {sig.journal.rating ? `★${sig.journal.rating}` : ''}
                              </span>
                            ) : null}
                          </div>
                          <span className="text-[10px] text-slate-500 block">{sig.timeStr}</span>
                        </td>

                        {/* Asset & Trade Style */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-white text-sm">{sig.symbol}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase font-mono ${
                              sig.tradeStyle === 'scalp' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                              sig.tradeStyle === 'swing' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                              'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            }`}>
                              {sig.tradeStyle} ({sig.timeframe})
                            </span>
                          </div>
                        </td>

                        {/* Direction */}
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-extrabold ${
                            isBuy ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}>
                            {isBuy ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                            {sig.direction}
                          </span>
                        </td>

                        {/* Entry Price */}
                        <td className="py-3.5 px-4 font-semibold text-slate-200">
                          ${sig.entryPrice.toFixed(sig.entryPrice < 10 ? 4 : 2)}
                        </td>

                        {/* Live Market Price (Matched Real Time) */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-white">${currentLivePrice.toFixed(currentLivePrice < 10 ? 4 : 2)}</span>
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                              </span>
                            </div>
                            <span className={`text-[10px] font-semibold ${isFloatingProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {isFloatingProfit ? '+' : ''}{priceDiffPct.toFixed(2)}% vs Entry
                            </span>
                          </div>
                        </td>

                        {/* SL / TP3 */}
                        <td className="py-3.5 px-4">
                          <div className="text-[11px] space-y-0.5">
                            <span className="text-rose-400 block">SL: ${sig.slPrice.toFixed(sig.slPrice < 10 ? 4 : 2)}</span>
                            <span className="text-emerald-400 block">TP3: ${sig.tp3Price.toFixed(sig.tp3Price < 10 ? 4 : 2)}</span>
                          </div>
                        </td>

                        {/* Enhanced Status Badges: Win, Loss, Active */}
                        <td className="py-3.5 px-4">
                          {isOpen ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 rounded-full text-[11px] font-bold font-mono animate-pulse shadow-sm shadow-cyan-950">
                              <Activity className="w-3.5 h-3.5" />
                              Active
                            </span>
                          ) : isWin ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full text-[11px] font-bold font-mono shadow-sm shadow-emerald-950">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              Win ({sig.status})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-500/15 text-rose-400 border border-rose-500/30 rounded-full text-[11px] font-bold font-mono shadow-sm shadow-rose-950">
                              <XCircle className="w-3.5 h-3.5 text-rose-400" />
                              Loss ({sig.status})
                            </span>
                          )}
                        </td>

                        {/* Trade Duration */}
                        <td className="py-3.5 px-4 text-slate-300">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            {sig.durationStr}
                          </span>
                        </td>

                        {/* Realized PnL */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex flex-col items-end">
                            <span className={`font-bold text-sm ${sig.pnlDollars >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {sig.pnlDollars >= 0 ? '+' : ''}${sig.pnlDollars.toFixed(2)}
                            </span>
                            {showAccountSimulator ? (
                              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded mt-0.5 ${
                                sig.pnlR >= 0 ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                              }`}>
                                {sig.pnlR >= 0 ? '+' : ''}${(sig.pnlR * riskPerTradeDollars).toFixed(2)} ({sig.pnlR} R)
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-mono">
                                {sig.pnlR >= 0 ? '+' : ''}{sig.pnlR} R
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Expand Details Trigger */}
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => setExpandedRowId(isExpanded ? null : sig.id)}
                            className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Row Detail Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-950/90 border-b border-slate-800">
                          <td colSpan={10} className="p-4 space-y-4">
                            
                            {/* Drawer Navigation Tabs */}
                            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setRowDrawerTabs(prev => ({ ...prev, [sig.id]: 'details' }))}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all ${
                                    (rowDrawerTabs[sig.id] || 'details') === 'details'
                                      ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                                  }`}
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                  Execution & AI Rationale
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setRowDrawerTabs(prev => ({ ...prev, [sig.id]: 'journal' }))}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all ${
                                    rowDrawerTabs[sig.id] === 'journal'
                                      ? 'bg-purple-600 text-white border border-purple-500 shadow-md'
                                      : 'text-purple-300 hover:bg-purple-950/50 border border-purple-500/20'
                                  }`}
                                >
                                  <BookOpen className="w-3.5 h-3.5 text-purple-300" />
                                  Trading Journal & Screenshots
                                  {sig.journal ? (
                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                  ) : null}
                                </button>
                              </div>

                              <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
                                Signal ID: {sig.id}
                              </span>
                            </div>

                            {/* Tab Content 1: Execution Details */}
                            {(rowDrawerTabs[sig.id] || 'details') === 'details' ? (
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
                                
                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1.5">
                                  <span className="font-bold text-indigo-400 uppercase tracking-wider block font-mono text-[10px]">
                                    Execution Parameters
                                  </span>
                                  <div className="space-y-1 text-slate-300 font-mono text-[11px]">
                                    <div><span className="text-slate-500">Confluence Score:</span> <span className="text-amber-400 font-bold">{sig.confluenceScore}/100</span></div>
                                    <div><span className="text-slate-500">HTF Trend Bias:</span> <span className="text-emerald-400 font-bold">{sig.htfBias}</span></div>
                                    <div><span className="text-slate-500">Trading Session:</span> <span className="text-slate-200">{sig.sessionName}</span></div>
                                    <div><span className="text-slate-500">Target TP1:</span> <span className="text-emerald-400">${sig.tp1Price.toFixed(sig.entryPrice < 10 ? 4 : 2)}</span></div>
                                    <div><span className="text-slate-500">Target TP2:</span> <span className="text-emerald-400">${sig.tp2Price.toFixed(sig.entryPrice < 10 ? 4 : 2)}</span></div>
                                  </div>
                                </div>

                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1.5 md:col-span-2">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1 font-mono text-[10px]">
                                      <Sparkles className="w-3.5 h-3.5" />
                                      Gemini Grounded AI Rationale
                                    </span>

                                    <button
                                      type="button"
                                      onClick={() => setRowDrawerTabs(prev => ({ ...prev, [sig.id]: 'journal' }))}
                                      className="text-[10px] text-purple-300 hover:text-white font-mono flex items-center gap-1 bg-purple-950/60 px-2.5 py-1 rounded-lg border border-purple-800/50 transition-colors"
                                    >
                                      <BookOpen className="w-3 h-3 text-purple-400" />
                                      {sig.journal ? 'View/Edit Journal Note' : '+ Attach Journal Note & Screenshots'}
                                    </button>
                                  </div>

                                  <p className="text-slate-300 leading-relaxed">
                                    {sig.aiRationale}
                                  </p>

                                  {/* Attached Journal Preview Card if exists */}
                                  {sig.journal && (
                                    <div className="mt-3 pt-3 border-t border-slate-800 bg-slate-950/80 p-3 rounded-xl border border-purple-500/20 space-y-2">
                                      <div className="flex items-center justify-between text-xs font-mono">
                                        <span className="font-bold text-purple-300 flex items-center gap-1.5">
                                          <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                                          Attached Trading Journal Note:
                                        </span>
                                        <div className="flex items-center gap-2">
                                          {sig.journal.rating && (
                                            <span className="text-amber-400 text-xs">
                                              {'★'.repeat(sig.journal.rating)}
                                            </span>
                                          )}
                                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                            {sig.journal.disciplineScore || 'Journaled'}
                                          </span>
                                        </div>
                                      </div>

                                      <p className="text-slate-300 text-xs font-mono italic">
                                        "{sig.journal.note}"
                                      </p>

                                      {sig.journal.tags && sig.journal.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1 pt-1">
                                          {sig.journal.tags.map(t => (
                                            <span key={t} className="px-2 py-0.5 bg-purple-950/80 text-purple-300 border border-purple-800/50 rounded text-[10px] font-mono">
                                              #{t}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>

                              </div>
                            ) : (
                              /* Tab Content 2: Sub-component TradeJournalEditor */
                              <TradeJournalEditor
                                signal={sig}
                                onSave={() => {
                                  loadSignals();
                                }}
                              />
                            )}

                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info bar */}
        <div className="bg-slate-950 px-4 py-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>Showing {filteredSignals.length} of {signals.length} total SQLite signal logs</span>
          <span>Database table: <code className="text-purple-400">signals</code></span>
        </div>
      </div>
    </div>

      {/* Optional Side Account Capital Simulator Panel */}
      {showAccountSimulator && (
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5 sticky top-20">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Custom Capital Simulator</h3>
                  <p className="text-[11px] text-slate-400">Match & simulate custom account sizes</p>
                </div>
              </div>
              <button
                onClick={() => setShowAccountSimulator(false)}
                className="text-slate-500 hover:text-slate-300 text-xs px-2 py-1 bg-slate-800/80 rounded"
              >
                Close
              </button>
            </div>

            {/* Manual Account Size Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Account Capital ($)</span>
                <span className="text-indigo-400 font-mono">${customAccountSize.toLocaleString()}</span>
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="number"
                  value={customAccountSize}
                  onChange={(e) => setCustomAccountSize(Math.max(100, Number(e.target.value) || 0))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm font-bold font-mono text-emerald-400 focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. 50000"
                  min={100}
                  step={1000}
                />
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[1000, 5000, 10000, 50000, 100000, 250000].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setCustomAccountSize(preset)}
                    className={`px-2 py-1 rounded text-[10px] font-mono font-bold transition-all ${
                      customAccountSize === preset
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                    }`}
                  >
                    ${preset >= 1000 ? `${preset / 1000}k` : preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Risk % per trade Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300 uppercase tracking-wider">Risk per Trade (%)</span>
                <span className="text-amber-400 font-mono">{customRiskPct}% (${riskPerTradeDollars.toLocaleString()} / trade)</span>
              </div>
              <input
                type="range"
                min="0.25"
                max="5.0"
                step="0.25"
                value={customRiskPct}
                onChange={(e) => setCustomRiskPct(parseFloat(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0.25% (Safe)</span>
                <span>1.0% (Standard)</span>
                <span>5.0% (Aggressive)</span>
              </div>
            </div>

            {/* Projected Account Performance Box */}
            <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-4 space-y-3 font-mono">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between border-b border-slate-800 pb-2">
                <span>Simulated ROI Summary</span>
                <span className="text-indigo-400">R:R Engine</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Starting Capital:</span>
                  <span className="font-bold text-slate-200">${customAccountSize.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Simulated Net Profit/Loss:</span>
                  <span className={`font-bold text-sm ${simStats.totalNetPnLDollars >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {simStats.totalNetPnLDollars >= 0 ? '+' : ''}${simStats.totalNetPnLDollars.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Return on Investment (ROI):</span>
                  <span className={`font-bold ${simStats.totalROI >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {simStats.totalROI >= 0 ? '+' : ''}{simStats.totalROI.toFixed(2)}%
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-800">
                  <span className="text-slate-300 font-bold">Projected Ending Balance:</span>
                  <span className="font-bold text-base text-cyan-300">
                    ${simStats.endingBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Extra Statistics for Custom Capital */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-0.5">
                <span className="text-slate-500 text-[10px] block uppercase">Best Win Trade</span>
                <span className="text-emerald-400 font-bold text-xs">+${simStats.bestWinDollars.toFixed(2)}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-0.5">
                <span className="text-slate-500 text-[10px] block uppercase">Worst Loss Trade</span>
                <span className="text-rose-400 font-bold text-xs">${simStats.worstLossDollars.toFixed(2)}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-0.5">
                <span className="text-slate-500 text-[10px] block uppercase">Avg Win Trade</span>
                <span className="text-emerald-400 font-bold text-xs">+${simStats.avgWinDollars.toFixed(2)}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-0.5">
                <span className="text-slate-500 text-[10px] block uppercase">Avg Loss Trade</span>
                <span className="text-rose-400 font-bold text-xs">-${simStats.avgLossDollars.toFixed(2)}</span>
              </div>
            </div>

            <div className="p-2.5 bg-indigo-950/30 border border-indigo-800/30 rounded-lg text-[11px] text-indigo-300">
              💡 <strong>Simulated Capital Mode:</strong> Recalculates all signal outcomes based on risking {customRiskPct}% (${riskPerTradeDollars.toFixed(0)}) on your ${customAccountSize.toLocaleString()} account.
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};
