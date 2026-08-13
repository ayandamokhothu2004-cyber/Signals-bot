import { Candlestick, SignalEvent, PineConfig, DashboardStats, TradeStyle } from '../types';
import { livePriceService } from '../services/livePriceService';
import { aiSentimentService } from '../services/aiSentimentService';

export interface SymbolAsset {
  symbol: string;
  name: string;
  basePrice: number;
  volatility: number;
  timeframe: string;
}

export const SYMBOL_ASSETS: SymbolAsset[] = [
  { symbol: 'BTCUSD', name: 'Bitcoin / US Dollar (Binance CCXT)', basePrice: 96450, volatility: 600, timeframe: '15m' },
  { symbol: 'ETHUSD', name: 'Ethereum / US Dollar (Binance CCXT)', basePrice: 3480, volatility: 35, timeframe: '15m' },
  { symbol: 'SOLUSD', name: 'Solana / US Dollar (Binance CCXT)', basePrice: 198.40, volatility: 2.8, timeframe: '15m' },
  { symbol: 'EURUSD', name: 'Euro / US Dollar (Twelve Data / Finnhub)', basePrice: 1.1525, volatility: 0.0018, timeframe: '15m' },
  { symbol: 'GBPUSD', name: 'British Pound / US Dollar (Twelve Data / Finnhub)', basePrice: 1.3280, volatility: 0.0022, timeframe: '15m' },
  { symbol: 'XAUUSD', name: 'Gold Spot / US Dollar (Twelve Data / Finnhub)', basePrice: 4385.50, volatility: 12.0, timeframe: '15m' },
  { symbol: 'NVDA', name: 'NVIDIA Corp (Finnhub Stock Quote)', basePrice: 138.50, volatility: 1.8, timeframe: '15m' },
];

export function generateCandlesticks(asset: SymbolAsset, count = 120): Candlestick[] {
  const candles: Candlestick[] = [];
  
  // Try to use live synchronized ticker price if available
  const liveTicker = livePriceService.getTicker(asset.symbol);
  const startPrice = liveTicker ? liveTicker.price : asset.basePrice;
  
  let currentPrice = startPrice;
  const now = Date.now();
  const stepMs = 15 * 60 * 1000; // 15 mins

  let trend = 1;
  let ema9 = currentPrice;
  let ema21 = currentPrice;

  for (let i = 0; i < count; i++) {
    const timestamp = now - (count - i) * stepMs;
    const dateObj = new Date(timestamp);
    const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Random walk with periodic trend shifts
    if (Math.random() < 0.12) {
      trend = Math.random() > 0.5 ? 1 : -1;
    }

    const noise = (Math.random() - 0.48) * asset.volatility;
    const change = (trend * asset.volatility * 0.25) + noise;

    const open = currentPrice;
    const close = Math.max(0.0001, open + change);
    const high = Math.max(open, close) + Math.abs(Math.random() * asset.volatility * 0.35);
    const low = Math.min(open, close) - Math.abs(Math.random() * asset.volatility * 0.35);
    const volume = Math.floor(Math.random() * 8000 + 2000);

    currentPrice = close;

    // Calculate indicators
    const k = 2 / (9 + 1);
    ema9 = close * k + ema9 * (1 - k);
    const k2 = 2 / (21 + 1);
    ema21 = close * k2 + ema21 * (1 - k2);

    const rsi = 40 + (Math.sin(i * 0.2) * 25) + (Math.random() * 10 - 5);
    const adx = 15 + Math.abs(Math.sin(i * 0.15) * 25);

    // Session logic
    const hours = dateObj.getUTCHours();
    const isLondon = hours >= 8 && hours < 16;
    const isNy = hours >= 13 && hours < 21;
    const sessionActive = isLondon || isNy;
    const sessionName = isLondon && isNy ? 'London + NY' : isLondon ? 'London' : isNy ? 'New York' : 'Off-Hours';

    // HTF Bias
    const htfBias = ema9 > ema21 ? 'BULLISH' : 'BEARISH';

    candles.push({
      time: timeStr,
      timestamp,
      open,
      high,
      low,
      close,
      volume,
      supertrend: ema21 * (trend === 1 ? 0.992 : 1.008),
      supertrendDir: trend === 1 ? 1 : -1,
      emaFast: ema9,
      emaSlow: ema21,
      rsi: Math.max(10, Math.min(90, rsi)),
      adx,
      htfBias,
      sessionActive,
      sessionName,
    });
  }

  return candles;
}

export function simulateSignals(
  candles: Candlestick[],
  config: PineConfig,
  symbolName: string
): { signals: SignalEvent[]; stats: DashboardStats } {
  const signals: SignalEvent[] = [];
  let openSignal: SignalEvent | null = null;

  let totalWins = 0;
  let totalLosses = 0;
  let totalRGained = 0;
  let grossGainR = 0;
  let grossLossR = 0;

  // Track style performance counters
  const styleStats = {
    scalp: { wins: 0, losses: 0 },
    day: { wins: 0, losses: 0 },
    swing: { wins: 0, losses: 0 },
  };

  const activeStyle: TradeStyle = config.tradeStyle || 'day';

  for (let i = 10; i < candles.length; i++) {
    const c = candles[i];
    const prevC = candles[i - 1];

    // Evaluate logic trigger
    let baseBuy = false;
    let baseSell = false;

    if (config.strategyLogic === 'supertrend_rsi') {
      const stCrossUp = prevC.supertrendDir === -1 && c.supertrendDir === 1;
      const stCrossDown = prevC.supertrendDir === 1 && c.supertrendDir === -1;
      baseBuy = stCrossUp && (c.rsi ? c.rsi > 45 && c.rsi < config.rsiOverbought : true);
      baseSell = stCrossDown && (c.rsi ? c.rsi < 55 && c.rsi > config.rsiOversold : true);
    } else if (config.strategyLogic === 'ema_adx') {
      const emaCrossUp = (prevC.emaFast || 0) <= (prevC.emaSlow || 0) && (c.emaFast || 0) > (c.emaSlow || 0);
      const emaCrossDown = (prevC.emaFast || 0) >= (prevC.emaSlow || 0) && (c.emaFast || 0) < (c.emaSlow || 0);
      baseBuy = emaCrossUp && (c.adx || 0) >= config.adxThreshold;
      baseSell = emaCrossDown && (c.adx || 0) >= config.adxThreshold;
    } else if (config.strategyLogic === 'rsi_bb_macd') {
      baseBuy = (c.rsi || 50) < 38 && c.close > c.open;
      baseSell = (c.rsi || 50) > 62 && c.close < c.open;
    }

    // Confluence score calculation
    let buyScore = 0;
    let sellScore = 0;

    if (c.htfBias === 'BULLISH') buyScore += config.weightHtfTrend;
    if (c.htfBias === 'BEARISH') sellScore += config.weightHtfTrend;

    if (c.sessionActive) {
      buyScore += config.weightSessionActive;
      sellScore += config.weightSessionActive;
    }

    if (c.volume > 4000) {
      buyScore += config.weightVolumeFilter;
      sellScore += config.weightVolumeFilter;
    }

    if ((c.rsi || 50) > 50) buyScore += config.weightOscillator;
    if ((c.rsi || 50) < 50) sellScore += config.weightOscillator;

    if ((c.adx || 0) > config.adxThreshold) {
      buyScore += config.weightTrendStrength;
      sellScore += config.weightTrendStrength;
    }

    // Filter by HTF bias (strictly enforced)
    const htfPassBuy = c.htfBias === 'BULLISH';
    const htfPassSell = c.htfBias === 'BEARISH';

    const minScore = Math.max(80, config.minConfluenceScore || 85);

    let validBuy = baseBuy && htfPassBuy && c.sessionActive && buyScore >= minScore;
    let validSell = baseSell && htfPassSell && c.sessionActive && sellScore >= minScore;

    // Reject conflicting Buy and Sell signals on the same bar
    if (validBuy && validSell) {
      if (buyScore >= sellScore) validSell = false;
      else validBuy = false;
    }

    // Process open signal price action checks
    if (openSignal) {
      // If an open signal exists, do not allow triggering a new signal in either direction until closed
      validBuy = false;
      validSell = false;
      const atrEst = c.close * 0.008; // ATR estimate
      const risk = atrEst * config.slAtrMult;

      if (openSignal.direction === 'BUY') {
        // Trailing stop check
        if (config.useTrailingStop && c.high > openSignal.entryPrice + risk * config.trailTriggerR) {
          const newTrail = c.high - atrEst * config.trailAtrMult;
          if (!openSignal.trailingSlPrice || newTrail > openSignal.trailingSlPrice) {
            openSignal.trailingSlPrice = newTrail;
          }
        }

        const effectiveSl = openSignal.trailingSlPrice ? Math.max(openSignal.slPrice, openSignal.trailingSlPrice) : openSignal.slPrice;

        if (c.high >= openSignal.tp3Price) {
          openSignal.status = 'TP3_HIT';
          openSignal.exitPrice = openSignal.tp3Price;
          openSignal.exitTime = c.time;
          openSignal.realizedR = config.tp3R;
          totalWins++;
          grossGainR += config.tp3R;
          totalRGained += config.tp3R;
          styleStats[openSignal.tradeStyle].wins++;
          openSignal = null;
        } else if (c.high >= openSignal.tp2Price) {
          openSignal.status = 'TP2_HIT';
        } else if (c.high >= openSignal.tp1Price) {
          openSignal.status = 'TP1_HIT';
        } else if (c.low <= effectiveSl) {
          if (openSignal.status === 'TP2_HIT') {
            totalWins++;
            grossGainR += config.tp2R;
            totalRGained += config.tp2R;
            styleStats[openSignal.tradeStyle].wins++;
            openSignal.realizedR = config.tp2R;
          } else if (openSignal.status === 'TP1_HIT') {
            totalWins++;
            grossGainR += config.tp1R;
            totalRGained += config.tp1R;
            styleStats[openSignal.tradeStyle].wins++;
            openSignal.realizedR = config.tp1R;
          } else {
            openSignal.status = 'SL_HIT';
            totalLosses++;
            grossLossR += 1.0;
            totalRGained -= 1.0;
            styleStats[openSignal.tradeStyle].losses++;
            openSignal.realizedR = -1.0;
          }
          openSignal.exitPrice = effectiveSl;
          openSignal.exitTime = c.time;
          openSignal = null;
        }
      } else if (openSignal.direction === 'SELL') {
        // Trailing stop check for sell
        if (config.useTrailingStop && c.low < openSignal.entryPrice - risk * config.trailTriggerR) {
          const newTrail = c.low + atrEst * config.trailAtrMult;
          if (!openSignal.trailingSlPrice || newTrail < openSignal.trailingSlPrice) {
            openSignal.trailingSlPrice = newTrail;
          }
        }

        const effectiveSl = openSignal.trailingSlPrice ? Math.min(openSignal.slPrice, openSignal.trailingSlPrice) : openSignal.slPrice;

        if (c.low <= openSignal.tp3Price) {
          openSignal.status = 'TP3_HIT';
          openSignal.exitPrice = openSignal.tp3Price;
          openSignal.exitTime = c.time;
          openSignal.realizedR = config.tp3R;
          totalWins++;
          grossGainR += config.tp3R;
          totalRGained += config.tp3R;
          styleStats[openSignal.tradeStyle].wins++;
          openSignal = null;
        } else if (c.low <= openSignal.tp2Price) {
          openSignal.status = 'TP2_HIT';
        } else if (c.low <= openSignal.tp1Price) {
          openSignal.status = 'TP1_HIT';
        } else if (c.high >= effectiveSl) {
          if (openSignal.status === 'TP2_HIT') {
            totalWins++;
            grossGainR += config.tp2R;
            totalRGained += config.tp2R;
            styleStats[openSignal.tradeStyle].wins++;
            openSignal.realizedR = config.tp2R;
          } else if (openSignal.status === 'TP1_HIT') {
            totalWins++;
            grossGainR += config.tp1R;
            totalRGained += config.tp1R;
            styleStats[openSignal.tradeStyle].wins++;
            openSignal.realizedR = config.tp1R;
          } else {
            openSignal.status = 'SL_HIT';
            totalLosses++;
            grossLossR += 1.0;
            totalRGained -= 1.0;
            styleStats[openSignal.tradeStyle].losses++;
            openSignal.realizedR = -1.0;
          }
          openSignal.exitPrice = effectiveSl;
          openSignal.exitTime = c.time;
          openSignal = null;
        }
      }
    }

    // Trigger new signal if flat
    if (!openSignal && (validBuy || validSell)) {
      const dir = validBuy ? 'BUY' : 'SELL';
      const entryPrice = c.close;
      
      // Multiplier depending on style
      const styleMult = activeStyle === 'scalp' ? 0.6 : activeStyle === 'swing' ? 1.8 : 1.0;
      const atrEst = c.close * (0.008 * styleMult);
      const risk = atrEst * config.slAtrMult;

      const slPrice = dir === 'BUY' ? entryPrice - risk : entryPrice + risk;
      const tp1Price = dir === 'BUY' ? entryPrice + risk * config.tp1R : entryPrice - risk * config.tp1R;
      const tp2Price = dir === 'BUY' ? entryPrice + risk * config.tp2R : entryPrice - risk * config.tp2R;
      const tp3Price = dir === 'BUY' ? entryPrice + risk * config.tp3R : entryPrice - risk * config.tp3R;

      const score = dir === 'BUY' ? buyScore : sellScore;

      const sig: SignalEvent = {
        id: `SIG_${i}_${dir}_${activeStyle}`,
        barIndex: i,
        time: c.time,
        timestamp: c.timestamp,
        symbol: symbolName,
        timeframe: activeStyle === 'scalp' ? '5m' : activeStyle === 'swing' ? '4h' : '15m',
        tradeStyle: activeStyle,
        direction: dir,
        entryPrice,
        slPrice,
        tp1Price,
        tp2Price,
        tp3Price,
        riskReward: config.tp3R,
        confluenceScore: score,
        htfBias: c.htfBias || 'NEUTRAL',
        sessionName: c.sessionName || 'London',
        status: 'OPEN',
        aiAnalysis: aiSentimentService.getFallbackResearch(symbolName, dir, activeStyle, entryPrice, score)
      };

      openSignal = sig;
      signals.push(sig);
    }
  }

  const resolvedTrades = totalWins + totalLosses;
  const winRate = resolvedTrades > 0 ? (totalWins / resolvedTrades) * 100 : 0;
  const avgR = resolvedTrades > 0 ? totalRGained / resolvedTrades : 0;
  const profitFactor = grossLossR > 0 ? grossGainR / grossLossR : grossGainR > 0 ? 3.5 : 1.0;

  const getStyleWinRate = (style: 'scalp' | 'day' | 'swing') => {
    const s = styleStats[style];
    const total = s.wins + s.losses;
    return total > 0 ? Math.round((s.wins / total) * 100) : Math.round(winRate || 68);
  };

  const lastCandle = candles[candles.length - 1];

  const stats: DashboardStats = {
    totalSignals: signals.length,
    wins: totalWins,
    losses: totalLosses,
    pending: openSignal ? 1 : 0,
    winRate: Math.round(winRate * 10) / 10,
    winRateScalp: getStyleWinRate('scalp'),
    winRateDay: getStyleWinRate('day'),
    winRateSwing: getStyleWinRate('swing'),
    profitFactor: Math.round(profitFactor * 100) / 100,
    avgR: Math.round(avgR * 100) / 100,
    totalRGained: Math.round(totalRGained * 10) / 10,
    currentTradeStatus: openSignal ? `${openSignal.direction} ACTIVE` : 'PENDING SETUP',
    currentHtfBias: lastCandle?.htfBias || 'NEUTRAL',
    currentScore: lastCandle ? 70 : 0,
    activeSession: lastCandle?.sessionName || 'London',
  };

  return { signals, stats };
}

