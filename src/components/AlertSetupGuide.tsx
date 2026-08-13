import React from 'react';
import { 
  Bell, 
  Volume2, 
  CheckCircle2, 
  Copy, 
  Sparkles, 
  HelpCircle, 
  Clock, 
  Smartphone,
  ShieldCheck
} from 'lucide-react';

interface AlertSetupGuideProps {
  scriptTitle: string;
  onCopyCode: () => void;
  copied: boolean;
}

export const AlertSetupGuide: React.FC<AlertSetupGuideProps> = ({
  scriptTitle,
  onCopyCode,
  copied,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg p-6 space-y-6 overflow-y-auto">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-950 to-teal-950 border border-emerald-500/30 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-slate-100">
              TradingView Alert & Sound Setup Guide
            </h2>
          </div>
          <p className="text-xs text-slate-300">
            Follow this step-by-step tutorial to configure instant audio chimes, desktop pop-ups, and mobile push notifications for every signal.
          </p>
        </div>

        <button
          onClick={onCopyCode}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-md ${
            copied
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
          }`}
        >
          {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Code Copied!' : 'Copy Script for TradingView'}
        </button>
      </div>

      {/* Step-by-Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Step 1 */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 relative space-y-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold font-mono flex items-center justify-center text-xs border border-emerald-500/30">
            01
          </div>
          <h3 className="font-bold text-slate-200 text-xs">Copy & Open Pine Editor</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Click "Copy Pine Script" in this tool. In TradingView, open the bottom panel named <strong>Pine Editor</strong>.
          </p>
        </div>

        {/* Step 2 */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 relative space-y-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold font-mono flex items-center justify-center text-xs border border-emerald-500/30">
            02
          </div>
          <h3 className="font-bold text-slate-200 text-xs">Add Indicator to Chart</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Paste the code, click <strong>Save</strong>, and then click <strong>Add to Chart</strong>. The signals and live dashboard table will appear.
          </p>
        </div>

        {/* Step 3 */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 relative space-y-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold font-mono flex items-center justify-center text-xs border border-emerald-500/30">
            03
          </div>
          <h3 className="font-bold text-slate-200 text-xs">Create TradingView Alert</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Press <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-[10px] font-mono text-emerald-400">Alt + A</kbd> or click the <strong>Clock icon</strong> on top right toolbar to open Create Alert.
          </p>
        </div>

        {/* Step 4 */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 relative space-y-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold font-mono flex items-center justify-center text-xs border border-emerald-500/30">
            04
          </div>
          <h3 className="font-bold text-slate-200 text-xs">Select Sound & Notification</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Set Condition: <span className="text-emerald-400 font-semibold">{scriptTitle}</span>. Check <strong>Play Sound</strong>, <strong>Show Pop-up</strong>, and <strong>App Notifications</strong>.
          </p>
        </div>
      </div>

      {/* Alert Configuration Details Box */}
      <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
        <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
          <Bell className="w-4 h-4 text-emerald-400" />
          Recommended Alert Dialog Options
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 bg-slate-900/80 rounded-lg border border-slate-800/80 space-y-2">
            <span className="font-bold text-slate-200 block">Condition Dropdown</span>
            <p className="text-slate-400">
              Select <strong>{scriptTitle}</strong> and choose either:
            </p>
            <ul className="list-disc list-inside text-slate-300 space-y-1 font-mono text-[11px]">
              <li><span className="text-emerald-400">Buy Signal Alert</span> (Fires on confirmed Longs)</li>
              <li><span className="text-rose-400">Sell Signal Alert</span> (Fires on confirmed Shorts)</li>
              <li><span className="text-cyan-400">Any Signal Alert</span> (Fires on both Longs & Shorts)</li>
            </ul>
          </div>

          <div className="p-3.5 bg-slate-900/80 rounded-lg border border-slate-800/80 space-y-2">
            <span className="font-bold text-slate-200 block">Notification Actions</span>
            <ul className="space-y-1.5 text-slate-300">
              <li className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span><strong>Play Sound:</strong> Choose Chirp, Handbell, Alarm, or Ping.</span>
              </li>
              <li className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span><strong>Notify in App:</strong> Push alert directly to your phone.</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span><strong>Expiration:</strong> Select Open-Ended for continuous 24/7 alerts.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* FAQ & Non-Repainting Guarantee */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
        <h3 className="font-bold text-slate-200 text-xs flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Non-Repainting Guarantee & Signal Timing
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Signals and alerts trigger strictly on <code className="text-emerald-400 font-mono">barstate.isconfirmed</code> (when the candlestick closes). This ensures that once a Buy or Sell arrow appears, it will <strong>NEVER disappear or repaint</strong> in future bars. Higher Timeframe security calls use <code className="text-emerald-400 font-mono">barmerge.lookahead_off</code> indexing closed bars to ensure 100% backtest-to-live accuracy.
        </p>
      </div>
    </div>
  );
};
