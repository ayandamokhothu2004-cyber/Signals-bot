import React, { useState } from 'react';
import { 
  PineConfig, 
  SignalStrategy, 
  HtfTimeframe, 
  RiskMode, 
  DashboardPosition 
} from '../types';
import { 
  Sliders, 
  Clock, 
  ShieldCheck, 
  TrendingUp, 
  Target, 
  Layout, 
  Bell, 
  ChevronRight,
  Zap
} from 'lucide-react';

interface PineConfigPanelProps {
  config: PineConfig;
  onChange: (updated: PineConfig) => void;
}

export const PineConfigPanel: React.FC<PineConfigPanelProps> = ({ config, onChange }) => {
  const [activeSection, setActiveSection] = useState<string>('logic');

  const updateConfig = <K extends keyof PineConfig>(key: K, value: PineConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg">
      
      {/* Panel Header */}
      <div className="bg-slate-950 p-3.5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Indicator Input Parameters
          </h2>
        </div>
        <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
          Pine Script v5
        </span>
      </div>

      {/* Accordion / Navigation Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-950/60 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveSection('logic')}
          className={`px-3 py-2 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSection === 'logic'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          1. Signal Logic
        </button>

        <button
          onClick={() => setActiveSection('htf')}
          className={`px-3 py-2 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSection === 'htf'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          2. HTF Trend
        </button>

        <button
          onClick={() => setActiveSection('session')}
          className={`px-3 py-2 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSection === 'session'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          3. Sessions
        </button>

        <button
          onClick={() => setActiveSection('confluence')}
          className={`px-3 py-2 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSection === 'confluence'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          4. Confluence
        </button>

        <button
          onClick={() => setActiveSection('risk')}
          className={`px-3 py-2 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSection === 'risk'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          5. Risk & TPs
        </button>

        <button
          onClick={() => setActiveSection('dash')}
          className={`px-3 py-2 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeSection === 'dash'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layout className="w-3.5 h-3.5" />
          6. Dashboard
        </button>
      </div>

      {/* Form Content Area */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1 text-slate-300 text-xs">
        
        {/* SECTION 1: SIGNAL LOGIC */}
        {activeSection === 'logic' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Primary Signal Strategy Engine
              </label>
              <select
                value={config.strategyLogic}
                onChange={(e) => updateConfig('strategyLogic', e.target.value as SignalStrategy)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 font-medium focus:ring-1 focus:ring-emerald-500"
              >
                <option value="supertrend_rsi">Option 1: Supertrend + RSI Momentum</option>
                <option value="ema_adx">Option 2: Fast/Slow EMA Crossover + ADX Trend</option>
                <option value="rsi_bb_macd">Option 3: RSI + Bollinger Bands Bounce / MACD</option>
              </select>
              <p className="mt-1 text-[11px] text-slate-400">
                {config.strategyLogic === 'supertrend_rsi' && 'Detects Supertrend flip combined with non-overbought RSI momentum.'}
                {config.strategyLogic === 'ema_adx' && 'Rides fast EMA crosses confirmed by ADX strength > threshold.'}
                {config.strategyLogic === 'rsi_bb_macd' && 'Captures oversold/overbought mean reversion bounces off BB bands.'}
              </p>
            </div>

            {config.strategyLogic === 'supertrend_rsi' && (
              <div className="p-3 bg-slate-950/70 rounded-lg border border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-200 text-xs">Supertrend & RSI Parameters</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">ST ATR Period</label>
                    <input
                      type="number"
                      value={config.stAtrPeriod}
                      onChange={(e) => updateConfig('stAtrPeriod', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">ST Multiplier</label>
                    <input
                      type="number"
                      step="0.1"
                      value={config.stMultiplier}
                      onChange={(e) => updateConfig('stMultiplier', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">RSI Period</label>
                    <input
                      type="number"
                      value={config.rsiPeriod}
                      onChange={(e) => updateConfig('rsiPeriod', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">RSI Overbought</label>
                    <input
                      type="number"
                      value={config.rsiOverbought}
                      onChange={(e) => updateConfig('rsiOverbought', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {config.strategyLogic === 'ema_adx' && (
              <div className="p-3 bg-slate-950/70 rounded-lg border border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-200 text-xs">EMA & ADX Parameters</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Fast EMA</label>
                    <input
                      type="number"
                      value={config.emaFastPeriod}
                      onChange={(e) => updateConfig('emaFastPeriod', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Slow EMA</label>
                    <input
                      type="number"
                      value={config.emaSlowPeriod}
                      onChange={(e) => updateConfig('emaSlowPeriod', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">ADX Threshold</label>
                    <input
                      type="number"
                      value={config.adxThreshold}
                      onChange={(e) => updateConfig('adxThreshold', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {config.strategyLogic === 'rsi_bb_macd' && (
              <div className="p-3 bg-slate-950/70 rounded-lg border border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-200 text-xs">Bollinger Bands & MACD</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">BB Period</label>
                    <input
                      type="number"
                      value={config.bbPeriod}
                      onChange={(e) => updateConfig('bbPeriod', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">BB StdDev</label>
                    <input
                      type="number"
                      step="0.1"
                      value={config.bbStdDev}
                      onChange={(e) => updateConfig('bbStdDev', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: HTF BIAS */}
        {activeSection === 'htf' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800">
              <div>
                <span className="font-bold text-slate-200 block">Higher Timeframe Filter</span>
                <span className="text-[11px] text-slate-400">Only buy when HTF trend is bullish; sell when bearish</span>
              </div>
              <input
                type="checkbox"
                checked={config.useHtfFilter}
                onChange={(e) => updateConfig('useHtfFilter', e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">HTF Timeframe Resolution</label>
              <select
                value={config.htfTimeframe}
                onChange={(e) => updateConfig('htfTimeframe', e.target.value as HtfTimeframe)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100"
              >
                <option value="5">5 Minutes (5m)</option>
                <option value="15">15 Minutes (15m)</option>
                <option value="60">1 Hour (1H)</option>
                <option value="240">4 Hours (4H)</option>
                <option value="D">Daily (1D)</option>
                <option value="W">Weekly (1W)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-950/70 rounded-lg border border-slate-800">
              <div>
                <label className="block text-slate-400 mb-1">HTF Fast EMA</label>
                <input
                  type="number"
                  value={config.htfEmaFast}
                  onChange={(e) => updateConfig('htfEmaFast', Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">HTF Slow EMA</label>
                <input
                  type="number"
                  value={config.htfEmaSlow}
                  onChange={(e) => updateConfig('htfEmaSlow', Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: SESSIONS */}
        {activeSection === 'session' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">London Session Filter</span>
                  <span className="text-[11px] text-slate-400">Default: 08:00 - 16:00 UTC</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.useLondonSession}
                  onChange={(e) => updateConfig('useLondonSession', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                />
              </div>
              {config.useLondonSession && (
                <input
                  type="text"
                  value={config.londonHours}
                  onChange={(e) => updateConfig('londonHours', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100 font-mono text-xs"
                />
              )}
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">New York Session Filter</span>
                  <span className="text-[11px] text-slate-400">Default: 13:00 - 21:00 UTC</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.useNySession}
                  onChange={(e) => updateConfig('useNySession', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                />
              </div>
              {config.useNySession && (
                <input
                  type="text"
                  value={config.nyHours}
                  onChange={(e) => updateConfig('nyHours', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100 font-mono text-xs"
                />
              )}
            </div>
          </div>
        )}

        {/* SECTION 4: CONFLUENCE */}
        {activeSection === 'confluence' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-bold text-slate-200">Minimum Confluence Score Threshold</label>
                <span className="text-emerald-400 font-mono font-bold text-sm">
                  {config.minConfluenceScore} / 100
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={config.minConfluenceScore}
                onChange={(e) => updateConfig('minConfluenceScore', Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 space-y-2">
              <h4 className="font-bold text-slate-200 text-xs">Confluence Score Weights (Max 100 total)</h4>

              <div className="flex justify-between items-center text-xs">
                <span>HTF Trend Alignment</span>
                <input
                  type="number"
                  value={config.weightHtfTrend}
                  onChange={(e) => updateConfig('weightHtfTrend', Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-800 rounded p-1 text-center font-mono text-emerald-400"
                />
              </div>

              <div className="flex justify-between items-center text-xs">
                <span>Active Session Match</span>
                <input
                  type="number"
                  value={config.weightSessionActive}
                  onChange={(e) => updateConfig('weightSessionActive', Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-800 rounded p-1 text-center font-mono text-emerald-400"
                />
              </div>

              <div className="flex justify-between items-center text-xs">
                <span>Volume Above Average</span>
                <input
                  type="number"
                  value={config.weightVolumeFilter}
                  onChange={(e) => updateConfig('weightVolumeFilter', Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-800 rounded p-1 text-center font-mono text-emerald-400"
                />
              </div>

              <div className="flex justify-between items-center text-xs">
                <span>Momentum Oscillator Confirmation</span>
                <input
                  type="number"
                  value={config.weightOscillator}
                  onChange={(e) => updateConfig('weightOscillator', Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-800 rounded p-1 text-center font-mono text-emerald-400"
                />
              </div>

              <div className="flex justify-between items-center text-xs">
                <span>ADX Trend Strength</span>
                <input
                  type="number"
                  value={config.weightTrendStrength}
                  onChange={(e) => updateConfig('weightTrendStrength', Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-800 rounded p-1 text-center font-mono text-emerald-400"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 5: RISK & TPS */}
        {activeSection === 'risk' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-3">
              <h4 className="font-bold text-slate-200 text-xs">Stop Loss & Multiple Take Profits</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Stop Loss ATR Mult</label>
                  <input
                    type="number"
                    step="0.1"
                    value={config.slAtrMult}
                    onChange={(e) => updateConfig('slAtrMult', Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">TP1 Multiplier (R)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={config.tp1R}
                    onChange={(e) => updateConfig('tp1R', Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">TP2 Multiplier (R)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={config.tp2R}
                    onChange={(e) => updateConfig('tp2R', Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">TP3 Multiplier (R)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={config.tp3R}
                    onChange={(e) => updateConfig('tp3R', Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Enable Dynamic Trailing Stop</span>
                  <span className="text-[11px] text-slate-400">Trails SL higher/lower once trade moves into profit</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.useTrailingStop}
                  onChange={(e) => updateConfig('useTrailingStop', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                />
              </div>

              {config.useTrailingStop && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-slate-400 mb-1">Start Trail (R Profit)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={config.trailTriggerR}
                      onChange={(e) => updateConfig('trailTriggerR', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Trail Distance (ATR)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={config.trailAtrMult}
                      onChange={(e) => updateConfig('trailAtrMult', Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION 6: DASHBOARD */}
        {activeSection === 'dash' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800">
              <div>
                <span className="font-bold text-slate-200 block">Show On-Chart Table Dashboard</span>
                <span className="text-[11px] text-slate-400">Renders win rate, signals, HTF bias, & active trade</span>
              </div>
              <input
                type="checkbox"
                checked={config.showDashboard}
                onChange={(e) => updateConfig('showDashboard', e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Table Corner Position</label>
              <select
                value={config.dashboardPosition}
                onChange={(e) => updateConfig('dashboardPosition', e.target.value as DashboardPosition)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100"
              >
                <option value="top_right">Top Right Corner</option>
                <option value="top_left">Top Left Corner</option>
                <option value="bottom_right">Bottom Right Corner</option>
                <option value="bottom_left">Bottom Left Corner</option>
              </select>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
              <label className="block font-bold text-slate-200">Alert Title Prefix</label>
              <input
                type="text"
                value={config.customAlertPrefix}
                onChange={(e) => updateConfig('customAlertPrefix', e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-slate-100 font-mono"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
