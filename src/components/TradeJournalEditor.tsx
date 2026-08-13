import React, { useState } from 'react';
import { DbSignalRecord, signalDatabaseService } from '../services/signalDatabaseService';
import { TradeJournalEntry } from '../types';
import { 
  BookOpen, 
  Star, 
  Tag, 
  Image as ImageIcon, 
  Upload, 
  Trash2, 
  Save, 
  Check, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  Plus, 
  Eye, 
  FileText, 
  GraduationCap,
  TrendingUp,
  TrendingDown,
  Clock,
  Maximize2
} from 'lucide-react';

interface TradeJournalEditorProps {
  signal: DbSignalRecord;
  onSave?: (updatedSignal: DbSignalRecord) => void;
  onClose?: () => void;
}

const PRESET_TAGS = [
  'A+ Setup',
  'London Open',
  'NY Volatility',
  'HTF Confluence',
  'Liquidity Sweep',
  'FOMO Entry',
  'Chased Price',
  'Slippage',
  'Early Exit',
  'Rule Followed'
];

export const TradeJournalEditor: React.FC<TradeJournalEditorProps> = ({
  signal,
  onSave,
  onClose
}) => {
  const existingJournal = signal.journal;

  const [note, setNote] = useState<string>(existingJournal?.note || '');
  const [lessonsLearned, setLessonsLearned] = useState<string>(existingJournal?.lessonsLearned || '');
  const [rating, setRating] = useState<number>(existingJournal?.rating || 5);
  const [disciplineScore, setDisciplineScore] = useState<'PERFECT' | 'MINOR_DEVIATION' | 'FOMO_VIOLATION'>(
    existingJournal?.disciplineScore || 'PERFECT'
  );
  const [tags, setTags] = useState<string[]>(existingJournal?.tags || []);
  const [customTagInput, setCustomTagInput] = useState<string>('');
  const [screenshots, setScreenshots] = useState<string[]>(existingJournal?.screenshots || []);
  const [selectedImageModal, setSelectedImageModal] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Toggle tag selection
  const handleToggleTag = (tag: string) => {
    if (tags.includes(tag)) {
      setTags(tags.filter(t => t !== tag));
    } else {
      setTags([...tags, tag]);
    }
  };

  // Add custom tag
  const handleAddCustomTag = () => {
    if (!customTagInput.trim()) return;
    const clean = customTagInput.trim();
    if (!tags.includes(clean)) {
      setTags([...tags, clean]);
    }
    setCustomTagInput('');
  };

  // Handle File Upload (Convert to Base64)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file: File) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setScreenshots(prev => [...prev, result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Generate Sample Chart Screenshot SVG Data URL for testing
  const handleGenerateSampleScreenshot = () => {
    const isBuy = signal.direction === 'BUY';
    const color = isBuy ? '#10b981' : '#f43f5e';
    const bg = '#090d16';
    const pnlText = signal.pnlR >= 0 ? `+${signal.pnlR}R ($${signal.pnlDollars})` : `${signal.pnlR}R ($${signal.pnlDollars})`;
    
    const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="350" viewBox="0 0 600 350" fill="none">
      <rect width="600" height="350" fill="${bg}"/>
      <line x1="50" y1="50" x2="50" y2="300" stroke="#1e293b" stroke-width="1"/>
      <line x1="50" y1="300" x2="550" y2="300" stroke="#1e293b" stroke-width="1"/>
      <!-- Grid lines -->
      <line x1="50" y1="110" x2="550" y2="110" stroke="#1e293b" stroke-dasharray="4 4"/>
      <line x1="50" y1="180" x2="550" y2="180" stroke="#1e293b" stroke-dasharray="4 4"/>
      <line x1="50" y1="250" x2="550" y2="250" stroke="#1e293b" stroke-dasharray="4 4"/>
      
      <!-- Simulated Price Action Line -->
      <path d="M 60 220 Q 120 240, 180 190 T 300 210 T 420 120 T 540 90" stroke="${color}" stroke-width="3" fill="none"/>
      
      <!-- Entry Marker -->
      <circle cx="180" cy="190" r="6" fill="${color}"/>
      <text x="195" y="195" fill="#f8fafc" font-family="monospace" font-size="12" font-weight="bold">ENTRY @ $${signal.entryPrice}</text>
      
      <!-- Exit Marker -->
      <circle cx="540" cy="90" r="6" fill="#38bdf8"/>
      <text x="410" y="80" fill="#38bdf8" font-family="monospace" font-size="12" font-weight="bold">EXIT @ $${signal.exitPrice || signal.entryPrice} (${pnlText})</text>
      
      <!-- Header Overlay -->
      <rect x="20" y="15" width="560" height="30" rx="6" fill="#0f172a" stroke="#334155"/>
      <text x="35" y="35" fill="#94a3b8" font-family="sans-serif" font-size="12" font-weight="bold">${signal.symbol} ${signal.timeframe} • ${signal.direction} • Confluence Score: ${signal.confluenceScore}/100</text>
    </svg>`;

    const encoded = 'data:image/svg+xml;base64,' + btoa(svgString);
    setScreenshots(prev => [...prev, encoded]);
  };

  // Remove Screenshot
  const handleRemoveScreenshot = (index: number) => {
    setScreenshots(screenshots.filter((_, idx) => idx !== index));
  };

  // Quick Note Template Injection
  const handleInsertTemplate = (type: 'breakout' | 'fomo' | 'review') => {
    if (type === 'breakout') {
      setNote(prev => prev + (prev ? '\n\n' : '') + 
        `[HTF Bias]: ${signal.htfBias} alignment on 4h chart.\n` +
        `[Setup]: Clean liquidity sweep before session open.\n` +
        `[Execution]: Limit order filled at $${signal.entryPrice}. Stop Loss placed at swing low ($${signal.slPrice}).`
      );
    } else if (type === 'fomo') {
      setNote(prev => prev + (prev ? '\n\n' : '') + 
        `[Psychology Check]: Felt slight anxiety when price moved rapidly. Entered without waiting for 15m candle close.\n` +
        `[Improvement Plan]: Next time set alert 2 pips before target zone instead of watching raw ticker tick-by-tick.`
      );
    } else if (type === 'review') {
      setNote(prev => prev + (prev ? '\n\n' : '') + 
        `[Post-Trade Review]: Risk/Reward achieved = ${signal.pnlR}R.\n` +
        `[Confluence Score]: ${signal.confluenceScore}/100.\n` +
        `[Result]: ${signal.status === 'WIN' ? 'Target hit cleanly.' : 'Stopped out as expected under risk rules.'}`
      );
    }
  };

  // Save Journal Entry
  const handleSaveJournal = () => {
    const updatedEntry: TradeJournalEntry = {
      note,
      lessonsLearned,
      rating,
      disciplineScore,
      tags,
      screenshots,
      updatedAt: Date.now()
    };

    signalDatabaseService.updateJournalEntry(signal.id, updatedEntry);

    const updatedSignalRecord: DbSignalRecord = {
      ...signal,
      journal: updatedEntry
    };

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);

    if (onSave) {
      onSave(updatedSignalRecord);
    }
  };

  const isWin = signal.status === 'WIN' || signal.status.includes('TP');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-2xl space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-tight">
                Quantitative Trade Journal & Execution Log
              </h3>
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-[10px] font-mono font-bold">
                #{signal.id}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Reflect on setup discipline, attach chart screenshots, and record key psychological takeaways.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Trade Quick Snapshot Bar */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs font-mono">
        <div>
          <span className="text-slate-500 text-[10px] block uppercase font-sans">Asset & Timeframe</span>
          <span className="font-bold text-white text-sm">{signal.symbol} ({signal.timeframe})</span>
        </div>
        <div>
          <span className="text-slate-500 text-[10px] block uppercase font-sans">Order Direction</span>
          <span className={`font-bold flex items-center gap-1 text-sm ${signal.direction === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>
            {signal.direction === 'BUY' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {signal.direction}
          </span>
        </div>
        <div>
          <span className="text-slate-500 text-[10px] block uppercase font-sans">Entry Price</span>
          <span className="font-bold text-slate-200">${signal.entryPrice.toFixed(signal.entryPrice < 10 ? 4 : 2)}</span>
        </div>
        <div>
          <span className="text-slate-500 text-[10px] block uppercase font-sans">Exit Price</span>
          <span className="font-bold text-slate-200">${(signal.exitPrice || signal.entryPrice).toFixed(signal.entryPrice < 10 ? 4 : 2)}</span>
        </div>
        <div>
          <span className="text-slate-500 text-[10px] block uppercase font-sans">Trade Outcome</span>
          <span className={`font-bold text-sm ${isWin ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isWin ? '🎯 WIN' : '🛑 LOSS'} ({signal.pnlR} R)
          </span>
        </div>
        <div>
          <span className="text-slate-500 text-[10px] block uppercase font-sans">Confluence Score</span>
          <span className="font-bold text-amber-400 text-sm">{signal.confluenceScore}/100</span>
        </div>
      </div>

      {/* Grid Section: Left Column (Execution Grading & Tags) | Right Column (Notes & Attachments) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Grade, Discipline & Tags */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Execution Rating (1 - 5 Stars) */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-mono flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              Trade Execution Grade:
            </label>
            
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`p-2 rounded-lg transition-all ${
                    star <= rating
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 scale-105'
                      : 'bg-slate-900 text-slate-600 border border-slate-800 hover:text-slate-400'
                  }`}
                >
                  <Star className={`w-5 h-5 ${star <= rating ? 'fill-amber-400' : ''}`} />
                </button>
              ))}
              <span className="text-xs font-mono font-bold text-amber-300 ml-2">
                {rating === 5 ? 'A+ Flawless' :
                 rating === 4 ? 'A- Good Execution' :
                 rating === 3 ? 'B Acceptable' :
                 rating === 2 ? 'C Minor Flaw' : 'F Impulsive FOMO'}
              </span>
            </div>
          </div>

          {/* Rule Discipline Selector */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-mono flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              Strategy Discipline Adherence:
            </label>

            <div className="grid grid-cols-1 gap-2 text-xs font-mono">
              <button
                type="button"
                onClick={() => setDisciplineScore('PERFECT')}
                className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                  disciplineScore === 'PERFECT'
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  100% Plan Compliance
                </span>
                <span className="text-[10px] opacity-75">Perfect</span>
              </button>

              <button
                type="button"
                onClick={() => setDisciplineScore('MINOR_DEVIATION')}
                className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                  disciplineScore === 'MINOR_DEVIATION'
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Minor Execution Deviation
                </span>
                <span className="text-[10px] opacity-75">Slippage/Late</span>
              </button>

              <button
                type="button"
                onClick={() => setDisciplineScore('FOMO_VIOLATION')}
                className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                  disciplineScore === 'FOMO_VIOLATION'
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  Rule Breach / FOMO Entry
                </span>
                <span className="text-[10px] opacity-75">Unplanned</span>
              </button>
            </div>
          </div>

          {/* Tag Selector */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-mono flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-purple-400" />
              Categorization Tags:
            </label>

            {/* Presets */}
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TAGS.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                      active
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}{tag}
                  </button>
                );
              })}
            </div>

            {/* Custom Tag Input */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
              <input
                type="text"
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomTag())}
                placeholder="Add custom tag (e.g. CPI Release)..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-purple-300 rounded-lg text-xs font-mono font-bold"
              >
                Add
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Journal Notes & Chart Screenshot Attachments */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Main Journal Note Text Area */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-mono flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-400" />
                Trading Notes & Reflection:
              </label>

              {/* Template Buttons */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">Insert Template:</span>
                <button
                  type="button"
                  onClick={() => handleInsertTemplate('breakout')}
                  className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-indigo-300 rounded text-[10px] font-mono font-bold"
                >
                  + Setup
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertTemplate('fomo')}
                  className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-rose-300 rounded text-[10px] font-mono font-bold"
                >
                  + Psychology
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertTemplate('review')}
                  className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-300 rounded text-[10px] font-mono font-bold"
                >
                  + Outcome
                </button>
              </div>
            </div>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={5}
              placeholder="Record your thoughts during trade entry, stop placement logic, market conditions, and emotions..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
            />
          </div>

          {/* Lessons Learned Field */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-mono flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Key Takeaway & Lesson for Next Trade:
            </label>
            <input
              type="text"
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              placeholder="e.g. Always wait for 15m candle close before entering market order..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Screenshot Attachments Gallery */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-mono flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                Chart Screenshots & Visual Evidence ({screenshots.length}):
              </label>

              <button
                type="button"
                onClick={handleGenerateSampleScreenshot}
                className="px-2.5 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition-colors"
                title="Synthesize sample chart screenshot"
              >
                <Plus className="w-3.5 h-3.5" />
                Synthesize Chart
              </button>
            </div>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 rounded-xl p-4 text-center cursor-pointer transition-colors relative bg-slate-900/50">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="w-6 h-6 text-slate-500 mx-auto mb-1.5" />
              <p className="text-xs font-bold text-slate-300">Click or drag & drop chart screenshots</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Supports PNG, JPG, WEBP format (Saved to local journal memory)</p>
            </div>

            {/* Attached Images Grid */}
            {screenshots.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {screenshots.map((imgUrl, index) => (
                  <div
                    key={index}
                    className="group relative bg-slate-900 border border-slate-800 rounded-xl overflow-hidden aspect-video shadow-md hover:border-slate-700 transition-all"
                  >
                    <img
                      src={imgUrl}
                      alt={`Chart screenshot ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Hover Overlay Actions */}
                    <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedImageModal(imgUrl)}
                        className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow"
                        title="View Fullscreen"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveScreenshot(index)}
                        className="p-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg shadow"
                        title="Delete Screenshot"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Bar: Save Button */}
          <div className="flex items-center justify-between pt-2">
            <div className="text-xs font-mono text-slate-500">
              {existingJournal?.updatedAt ? (
                <span>Last saved: {new Date(existingJournal.updatedAt).toLocaleTimeString()}</span>
              ) : (
                <span>Unsaved draft</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {isSaved && (
                <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg animate-in fade-in">
                  <Check className="w-4 h-4" />
                  Saved to Signal Database!
                </span>
              )}

              <button
                type="button"
                onClick={handleSaveJournal}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold font-mono shadow-lg shadow-indigo-600/30 transition-all"
              >
                <Save className="w-4 h-4" />
                Save Journal Entry
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Lightbox Modal for Fullscreen Screenshot Review */}
      {selectedImageModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-5xl w-full max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl p-2 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-3 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-300 font-mono">
                Trade #{signal.id} • {signal.symbol} Chart Review
              </span>
              <button
                type="button"
                onClick={() => setSelectedImageModal(null)}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-2 flex items-center justify-center">
              <img
                src={selectedImageModal}
                alt="Enlarged screenshot"
                className="max-w-full max-h-[75vh] object-contain rounded-lg border border-slate-800"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
