import React from 'react';
import { PineConfig } from '../types';
import { SYMBOL_ASSETS, generateCandlesticks, simulateSignals } from '../data/mockMarketData';
import { TrendingUp, Award, Target, Activity, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';

interface PerformanceBacktestStatsProps {
  config: PineConfig;
}

export const PerformanceBacktestStats: React.FC<PerformanceBacktestStatsProps> = ({ config }) => {
  // Aggregate stats across all supported symbol assets
  const aggregatedData = SYMBOL_ASSETS.map((asset) => {
    const candles = generateCandlesticks(asset, 100);
    return simulateSignals(candles, config, asset.symbol);
  });

  const allSignals = aggregatedData.flatMap((d) => d.signals);

  const totalWins = allSignals.filter((s) => s.status.includes('TP')).length;
  const totalLosses = allSignals.filter((s) => s.status === 'SL_HIT').length;
  const resolved = totalWins + totalLosses;
  const winRate = resolved > 0 ? Math.round((totalWins / resolved) * 100) : 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg p-4 space-y-4">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            Simulated Signal Analytics Engine
          </h3>
          <p className="text-xs text-slate-400">
            Real-time multi-asset signal verification based on current Pine inputs
          </p>
        </div>
        <span className="px-2.5 py-1 text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg">
          {allSignals.length} Total Signals Analyzed
        </span>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-medium block mb-1">Win Rate %</span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold font-mono text-emerald-400">{winRate}%</span>
            <span className="text-[10px] text-slate-500">{totalWins}W / {totalLosses}L</span>
          </div>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-medium block mb-1">Risk:Reward Potential</span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold font-mono text-cyan-400">1 : {config.tp3R}</span>
            <span className="text-[10px] text-slate-500">TP3 Target</span>
          </div>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-medium block mb-1">Min Confluence Pass</span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold font-mono text-purple-400">{config.minConfluenceScore} pts</span>
            <span className="text-[10px] text-slate-500">Threshold</span>
          </div>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-medium block mb-1">HTF Filter Status</span>
          <div className="flex items-baseline gap-2">
            <span className={`text-sm font-bold font-mono ${config.useHtfFilter ? 'text-emerald-400' : 'text-slate-500'}`}>
              {config.useHtfFilter ? `ACTIVE (${config.htfTimeframe}m)` : 'DISABLED'}
            </span>
          </div>
        </div>
      </div>

      {/* Signal History Table */}
      <div className="flex-1 overflow-hidden flex flex-col bg-slate-950 rounded-xl border border-slate-800">
        <div className="p-3 border-b border-slate-800 font-bold text-xs text-slate-300">
          Recent Generated Signals Log
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/80 text-slate-400 sticky top-0 border-b border-slate-800">
              <tr>
                <th className="p-2.5">Symbol</th>
                <th className="p-2.5">Type</th>
                <th className="p-2.5">Entry Price</th>
                <th className="p-2.5">Stop Loss</th>
                <th className="p-2.5">TP1 / TP2 / TP3</th>
                <th className="p-2.5">Confluence</th>
                <th className="p-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {allSignals.map((sig) => (
                <tr key={sig.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="p-2.5 font-bold text-slate-100">{sig.symbol}</td>
                  <td className="p-2.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        sig.direction === 'BUY'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {sig.direction}
                    </span>
                  </td>
                  <td className="p-2.5 text-slate-200">{sig.entryPrice.toFixed(2)}</td>
                  <td className="p-2.5 text-rose-400">{sig.slPrice.toFixed(2)}</td>
                  <td className="p-2.5 text-emerald-400">
                    {sig.tp1Price.toFixed(2)} / {sig.tp2Price.toFixed(2)} / {sig.tp3Price.toFixed(2)}
                  </td>
                  <td className="p-2.5 font-bold text-cyan-400">{sig.confluenceScore} pts</td>
                  <td className="p-2.5 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        sig.status.includes('TP')
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : sig.status === 'SL_HIT'
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {sig.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
