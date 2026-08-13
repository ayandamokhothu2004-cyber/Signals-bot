export type SignalStrategy = 'supertrend_rsi' | 'ema_adx' | 'rsi_bb_macd';

export type HtfTimeframe = '5' | '15' | '60' | '240' | 'D' | 'W';

export type RiskMode = 'atr' | 'fixed_rr' | 'percent';

export type DashboardPosition = 'top_right' | 'top_left' | 'bottom_right' | 'bottom_left';

export type TradeStyle = 'scalp' | 'day' | 'swing';

export interface AISentimentResult {
  sentimentScore: number; // 0 to 100
  rationale: string;
  sources: string[];
  bullishDrivers: string[];
  bearishDrivers: string[];
  macroRiskWarning?: string;
}

export interface LivePriceTicker {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  change24h: number;
  high24h: number;
  low24h: number;
  lastUpdated: number;
  source: string; // e.g. 'Binance Live WS', 'MetaTrader 5 Direct', 'Twelve Data REST', 'Finnhub REST', 'Polygon.io', 'Yahoo Finance (Fallback)'
  providerTier?: 'PRIMARY_DIRECT' | 'SECONDARY_FALLBACK' | 'DELAYED';
  latencyMs?: number;
  isStale?: boolean;
}

export interface MarketNewsItem {
  id: string;
  title: string;
  summary: string;
  category: 'Crypto' | 'Forex' | 'Macro' | 'Stocks' | 'All';
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  affectedSymbols: string[];
  timestamp: string;
  source: string;
  analysis: string;
  url?: string;
}

export interface InteractiveRrSetup {
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  slPrice: number;
  tp1Price: number;
  tp2Price: number;
  tp3Price: number;
  accountSize: number;
  riskPercent: number; // e.g. 1.0 = 1%
  positionSizeUnits: number;
  dollarRisk: number;
  dollarRewardTp1: number;
  dollarRewardTp2: number;
  dollarRewardTp3: number;
  riskRewardRatio: number;
  estimatedWinProbability: number; // %
}

export interface PineConfig {
  scriptTitle: string;
  strategyLogic: SignalStrategy;
  tradeStyle: TradeStyle; // scalp | day | swing
  
  // HTF Confirmation
  useHtfFilter: boolean;
  htfTimeframe: HtfTimeframe;
  htfEmaFast: number;
  htfEmaSlow: number;

  // Session Filters
  useLondonSession: boolean;
  londonHours: string; // e.g. "0800-1600:1234567"
  useNySession: boolean;
  nyHours: string; // e.g. "1300-2100:1234567"

  // Confluence Scoring
  minConfluenceScore: number; // 0 - 100
  weightHtfTrend: number;
  weightSessionActive: number;
  weightVolumeFilter: number;
  weightOscillator: number;
  weightTrendStrength: number;

  // Strategy Specific Parameters
  // 1. Supertrend + RSI
  stAtrPeriod: number;
  stMultiplier: number;
  rsiPeriod: number;
  rsiOverbought: number;
  rsiOversold: number;

  // 2. EMA + ADX
  emaFastPeriod: number;
  emaSlowPeriod: number;
  adxPeriod: number;
  adxThreshold: number;

  // 3. RSI + BB + MACD
  bbPeriod: number;
  bbStdDev: number;
  macdFast: number;
  macdSlow: number;
  macdSignal: number;

  // Risk Management & Multi-TP
  riskMode: RiskMode;
  atrPeriod: number;
  slAtrMult: number;
  tp1R: number;
  tp2R: number;
  tp3R: number;
  
  // Trailing SL
  useTrailingStop: boolean;
  trailTriggerR: number; // Starts trailing after price moves X R in profit
  trailAtrMult: number;

  // Dashboard Settings
  showDashboard: boolean;
  dashboardPosition: DashboardPosition;
  dashboardTheme: 'dark' | 'light' | 'emerald';

  // Alerts
  alertSoundEnabled: boolean;
  customAlertPrefix: string;
}

export interface Candlestick {
  time: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  supertrend?: number;
  supertrendDir?: 1 | -1;
  emaFast?: number;
  emaSlow?: number;
  rsi?: number;
  adx?: number;
  htfBias?: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  sessionActive?: boolean;
  sessionName?: string;
  confluenceScore?: number;
}

export interface SignalEvent {
  id: string;
  barIndex: number;
  time: string;
  timestamp: number;
  symbol: string;
  timeframe: string;
  tradeStyle: TradeStyle; // 'scalp' | 'day' | 'swing'
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  slPrice: number;
  tp1Price: number;
  tp2Price: number;
  tp3Price: number;
  riskReward: number;
  confluenceScore: number;
  htfBias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  sessionName: string;
  status: 'OPEN' | 'TP1_HIT' | 'TP2_HIT' | 'TP3_HIT' | 'SL_HIT';
  exitPrice?: number;
  exitTime?: string;
  realizedR?: number;
  trailingSlPrice?: number;
  aiAnalysis?: AISentimentResult;
}

export interface DashboardStats {
  totalSignals: number;
  wins: number;
  losses: number;
  pending: number;
  winRate: number; // Overall %
  winRateScalp: number; // Scalp %
  winRateDay: number; // Day Trade %
  winRateSwing: number; // Swing %
  profitFactor: number;
  avgR: number;
  totalRGained: number;
  currentTradeStatus: string;
  currentHtfBias: string;
  currentScore: number;
  activeSession: string;
}

export interface TradeJournalEntry {
  note: string;
  tags: string[];
  screenshots: string[]; // Base64 or image URLs
  rating?: number; // 1 to 5 execution grade
  updatedAt: number;
  lessonsLearned?: string;
  disciplineScore?: 'PERFECT' | 'MINOR_DEVIATION' | 'FOMO_VIOLATION';
}

export interface ScriptPreset {
  id: string;
  name: string;
  description: string;
  config: Partial<PineConfig>;
}

