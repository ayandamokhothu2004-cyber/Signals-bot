import { SignalEvent, TradeStyle, TradeJournalEntry } from '../types';
import { livePriceService } from './livePriceService';

export interface DbSignalRecord {
  id: string;
  timestamp: number;
  timeStr: string;
  symbol: string;
  timeframe: string;
  tradeStyle: TradeStyle;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  slPrice: number;
  tp1Price: number;
  tp2Price: number;
  tp3Price: number;
  exitPrice?: number;
  status: 'OPEN' | 'WIN' | 'LOSS' | 'TP1_HIT' | 'TP2_HIT' | 'TP3_HIT' | 'SL_HIT';
  confluenceScore: number;
  htfBias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  sessionName: string;
  durationMinutes: number;
  durationStr: string;
  pnlDollars: number;
  pnlR: number;
  aiRationale: string;
  journal?: TradeJournalEntry;
}

const STORAGE_KEY = 'sqlite_quant_signals_v3';

class SignalDatabaseService {
  private records: DbSignalRecord[] = [];

  constructor() {
    this.initDatabase();
  }

  private initDatabase() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.records = parsed;
          return;
        }
      }
    } catch {
      // Fallback if parsing fails
    }

    // Seed realistic SQLite database table if empty
    this.records = this.generateSeedData();
    this.saveToStorage();
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.records));
    } catch {
      // Storage quota safety
    }
  }

  private generateSeedData(): DbSignalRecord[] {
    const now = Date.now();
    const symbols = [
      { sym: 'BTCUSD', base: 96450, dec: 2 },
      { sym: 'ETHUSD', base: 3480, dec: 2 },
      { sym: 'SOLUSD', base: 198.4, dec: 2 },
      { sym: 'EURUSD', base: 1.1525, dec: 4 },
      { sym: 'GBPUSD', base: 1.3280, dec: 4 },
      { sym: 'XAUUSD', base: 4385.5, dec: 2 },
      { sym: 'NVDA', base: 138.2, dec: 2 },
    ];

    const styles: TradeStyle[] = ['scalp', 'day', 'swing'];
    const statuses: DbSignalRecord['status'][] = ['WIN', 'WIN', 'WIN', 'LOSS', 'WIN', 'WIN', 'LOSS', 'OPEN'];

    const seed: DbSignalRecord[] = [];

    for (let i = 0; i < 32; i++) {
      const symObj = symbols[i % symbols.length];
      const symbol = symObj.sym;
      const tradeStyle = styles[i % styles.length];
      const direction: 'BUY' | 'SELL' = i % 2 === 0 ? 'BUY' : 'SELL';
      
      // Minutes ago
      const offsetMins = (32 - i) * 45 + Math.floor(Math.random() * 20);
      const timestamp = now - offsetMins * 60 * 1000;
      const dateObj = new Date(timestamp);
      const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      // Price noise
      const mult = direction === 'BUY' ? 1 : -1;
      const entryPrice = parseFloat((symObj.base * (1 + (Math.random() - 0.5) * 0.02)).toFixed(symObj.dec));
      
      const styleRiskPct = tradeStyle === 'scalp' ? 0.005 : tradeStyle === 'swing' ? 0.025 : 0.012;
      const riskDist = entryPrice * styleRiskPct;
      
      const slPrice = parseFloat((direction === 'BUY' ? entryPrice - riskDist : entryPrice + riskDist).toFixed(symObj.dec));
      const tp1Price = parseFloat((direction === 'BUY' ? entryPrice + riskDist * 1.5 : entryPrice - riskDist * 1.5).toFixed(symObj.dec));
      const tp2Price = parseFloat((direction === 'BUY' ? entryPrice + riskDist * 2.5 : entryPrice - riskDist * 2.5).toFixed(symObj.dec));
      const tp3Price = parseFloat((direction === 'BUY' ? entryPrice + riskDist * 3.5 : entryPrice - riskDist * 3.5).toFixed(symObj.dec));

      const status = i === 0 || i === 5 ? 'OPEN' : statuses[i % statuses.length];

      let exitPrice: number | undefined;
      let pnlR = 0;
      let pnlDollars = 0;
      let durationMinutes = Math.floor(Math.random() * (tradeStyle === 'scalp' ? 35 : tradeStyle === 'swing' ? 480 : 120)) + 12;

      if (status === 'WIN') {
        pnlR = parseFloat((1.8 + Math.random() * 1.7).toFixed(2));
        pnlDollars = parseFloat((pnlR * 125 + Math.random() * 50).toFixed(2));
        exitPrice = direction === 'BUY' ? entryPrice + riskDist * pnlR : entryPrice - riskDist * pnlR;
      } else if (status === 'LOSS' || status === 'SL_HIT') {
        pnlR = -1.0;
        pnlDollars = -125.0;
        exitPrice = slPrice;
      } else {
        // OPEN position
        durationMinutes = Math.floor((now - timestamp) / (60 * 1000));
        pnlR = parseFloat(((Math.random() - 0.3) * 1.2).toFixed(2));
        pnlDollars = parseFloat((pnlR * 125).toFixed(2));
      }

      if (exitPrice) exitPrice = parseFloat(exitPrice.toFixed(symObj.dec));

      const durationStr = durationMinutes >= 60 
        ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`
        : `${durationMinutes} mins`;

      const score = Math.floor(75 + Math.random() * 20);

      // Seed sample journal entries for first two trades
      let sampleJournal: TradeJournalEntry | undefined;
      if (i === 1) {
        sampleJournal = {
          note: "Clean execution following London open liquidity sweep. Entry occurred right as 15m Supertrend turned green with high ADX confirmation.",
          tags: ["A+ Setup", "London Open", "High Confluence"],
          rating: 5,
          disciplineScore: "PERFECT",
          lessonsLearned: "Patience paid off waiting for the 15m candle close before entering.",
          screenshots: [],
          updatedAt: now - 3600000
        };
      } else if (i === 3) {
        sampleJournal = {
          note: "Entered slightly early before the full candle close due to FOMO. Price briefly moved into drawdown before hitting SL.",
          tags: ["FOMO Entry", "Slippage", "Rule Violation"],
          rating: 2,
          disciplineScore: "FOMO_VIOLATION",
          lessonsLearned: "Always wait for candle completion. Never market order on impulses.",
          screenshots: [],
          updatedAt: now - 7200000
        };
      }

      seed.push({
        id: `SQ_SIG_${1000 + i}`,
        timestamp,
        timeStr,
        symbol,
        timeframe: tradeStyle === 'scalp' ? '5m' : tradeStyle === 'swing' ? '4h' : '15m',
        tradeStyle,
        direction,
        entryPrice,
        slPrice,
        tp1Price,
        tp2Price,
        tp3Price,
        exitPrice,
        status,
        confluenceScore: score,
        htfBias: direction === 'BUY' ? 'BULLISH' : 'BEARISH',
        sessionName: i % 3 === 0 ? 'London Session' : i % 3 === 1 ? 'New York Session' : 'Asian Overlap',
        durationMinutes,
        durationStr,
        pnlDollars,
        pnlR,
        aiRationale: `${direction} ${tradeStyle.toUpperCase()} setup validated by institutional order flow sweep and multi-timeframe EMA alignment @ ${entryPrice.toFixed(symObj.dec)}.`,
        journal: sampleJournal
      });
    }

    return seed;
  }

  public updateJournalEntry(id: string, journal: TradeJournalEntry) {
    const idx = this.records.findIndex(r => r.id === id);
    if (idx !== -1) {
      this.records[idx] = {
        ...this.records[idx],
        journal
      };
      this.saveToStorage();
    }
  }

  public getAllSignals(): DbSignalRecord[] {
    return [...this.records];
  }

  public querySql(queryStr: string): DbSignalRecord[] {
    // Simulates an SQL engine parser for SQLite console/filter
    let result = [...this.records];
    const q = queryStr.toUpperCase();

    if (q.includes('WHERE SYMBOL')) {
      const match = queryStr.match(/SYMBOL\s*=\s*['"]?([A-Z0-9]+)['"]?/i);
      if (match) {
        result = result.filter(r => r.symbol.toUpperCase() === match[1].toUpperCase());
      }
    }

    if (q.includes('WHERE STATUS')) {
      if (q.includes('WIN')) result = result.filter(r => r.status === 'WIN');
      else if (q.includes('LOSS')) result = result.filter(r => r.status === 'LOSS' || r.status === 'SL_HIT');
      else if (q.includes('OPEN')) result = result.filter(r => r.status === 'OPEN');
    }

    if (q.includes('ORDER BY TIMESTAMP DESC') || q.includes('ORDER BY ID DESC')) {
      result.sort((a, b) => b.timestamp - a.timestamp);
    } else if (q.includes('ORDER BY PNL')) {
      result.sort((a, b) => b.pnlDollars - a.pnlDollars);
    }

    return result;
  }

  public addSignal(sig: SignalEvent | DbSignalRecord) {
    let rec: DbSignalRecord;

    if ('durationMinutes' in sig) {
      rec = sig as DbSignalRecord;
    } else {
      const now = Date.now();
      const dateObj = new Date(sig.timestamp || now);
      const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      rec = {
        id: sig.id || `SQ_SIG_${Date.now()}`,
        timestamp: sig.timestamp || now,
        timeStr: sig.time || timeStr,
        symbol: sig.symbol,
        timeframe: sig.timeframe || '15m',
        tradeStyle: sig.tradeStyle || 'day',
        direction: sig.direction,
        entryPrice: sig.entryPrice,
        slPrice: sig.slPrice,
        tp1Price: sig.tp1Price,
        tp2Price: sig.tp2Price,
        tp3Price: sig.tp3Price,
        exitPrice: sig.exitPrice,
        status: (sig.status === 'OPEN' ? 'OPEN' : sig.status.includes('TP') ? 'WIN' : sig.status.includes('SL') ? 'LOSS' : 'WIN') as DbSignalRecord['status'],
        confluenceScore: sig.confluenceScore,
        htfBias: sig.htfBias || 'BULLISH',
        sessionName: sig.sessionName || 'London',
        durationMinutes: 18,
        durationStr: '18 mins',
        pnlDollars: sig.realizedR ? sig.realizedR * 125 : 225.0,
        pnlR: sig.realizedR || 1.8,
        aiRationale: sig.aiAnalysis?.rationale || `${sig.direction} signal dispatched automatically by Python Quantitative Bot Engine.`
      };
    }

    // Unshift to place newest on top
    this.records = [rec, ...this.records];
    this.saveToStorage();
  }

  public deleteSignal(id: string) {
    this.records = this.records.filter(r => r.id !== id);
    this.saveToStorage();
  }

  public clearAll() {
    this.records = [];
    this.saveToStorage();
  }

  public resetSeedData() {
    this.records = this.generateSeedData();
    this.saveToStorage();
    return this.records;
  }
}

export const signalDatabaseService = new SignalDatabaseService();
