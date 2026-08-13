import { PineConfig } from './types';

export const defaultPineConfig: PineConfig = {
  scriptTitle: 'Ultimate Confluence Signal Engine [v5]',
  strategyLogic: 'supertrend_rsi',
  tradeStyle: 'day',
  
  // HTF Confirmation
  useHtfFilter: true,
  htfTimeframe: '240', // 4 Hour
  htfEmaFast: 20,
  htfEmaSlow: 50,

  // Session Filters
  useLondonSession: true,
  londonHours: '0800-1600:1234567',
  useNySession: true,
  nyHours: '1300-2100:1234567',

  // Confluence Scoring
  minConfluenceScore: 60,
  weightHtfTrend: 25,
  weightSessionActive: 20,
  weightVolumeFilter: 15,
  weightOscillator: 20,
  weightTrendStrength: 20,

  // Strategy Specific Parameters
  stAtrPeriod: 10,
  stMultiplier: 3.0,
  rsiPeriod: 14,
  rsiOverbought: 70,
  rsiOversold: 30,

  emaFastPeriod: 9,
  emaSlowPeriod: 21,
  adxPeriod: 14,
  adxThreshold: 20,

  bbPeriod: 20,
  bbStdDev: 2.0,
  macdFast: 12,
  macdSlow: 26,
  macdSignal: 9,

  // Risk Management
  riskMode: 'atr',
  atrPeriod: 14,
  slAtrMult: 1.5,
  tp1R: 1.0,
  tp2R: 2.0,
  tp3R: 3.0,

  // Trailing Stop
  useTrailingStop: true,
  trailTriggerR: 1.0,
  trailAtrMult: 1.0,

  // Dashboard
  showDashboard: true,
  dashboardPosition: 'top_right',
  dashboardTheme: 'dark',

  // Alerts
  alertSoundEnabled: true,
  customAlertPrefix: '[SIGNAL ALERT]',
};

export function generatePineScriptCode(config: PineConfig = defaultPineConfig): string {
  const c = config;
  
  return `//@version=5
// ============================================================================
// ${c.scriptTitle.toUpperCase()}
// Created for TradingView Pine Script v5
// ----------------------------------------------------------------------------
// STRICT COMPLIANCE & SAFETY NOTICE:
// - THIS IS A SIGNAL-ONLY INDICATOR TOOL. IT DOES NOT PLACE REAL TRADES.
// - NO strategy.entry / strategy.exit FUNCTIONS ARE USED.
// - NON-REPAINTING GUARANTEE: Uses barstate.isconfirmed & lookahead_off security.
// ============================================================================
// HOW TO USE THIS INDICATOR:
// 1. Copy this entire code block into the TradingView Pine Editor (v5).
// 2. Click "Save" and then "Add to Chart".
// 3. Open Settings (gear icon) to select your Signal Logic, HTF Timeframe, 
//    Session Filters, Confluence Threshold, and Risk parameters.
// 4. TO SET UP SOUND ALERTS:
//    - Click the Alert icon (clock) on top right or press Alt+A.
//    - Condition: Select "${c.scriptTitle}" -> "Buy Signal" or "Sell Signal" 
//      or "Any Valid Signal".
//    - Expiration: Open-ended / set long date.
//    - Alert Actions: Check "Play Sound", "Show Pop-up", and "Send Email/App".
// ============================================================================

indicator("${c.scriptTitle}", overlay=true, max_labels_count=500, max_lines_count=500, max_boxes_count=500)

// ============================================================================
// SECTION 1: USER INPUTS
// ============================================================================

// --- Signal Logic Options ---
grp_logic = "1. SIGNAL ENGINE LOGIC"
i_strategy_mode = input.string("${c.strategyLogic === 'supertrend_rsi' ? 'Supertrend + RSI' : c.strategyLogic === 'ema_adx' ? 'EMA Crossover + ADX' : 'RSI + BB / MACD'}", "Primary Signal Logic", options=["Supertrend + RSI", "EMA Crossover + ADX", "RSI + BB / MACD"], group=grp_logic, tooltip="Choose the core technical signal trigger logic")

// --- Multi-Timeframe Confirmation ---
grp_htf = "2. MULTI-TIMEFRAME CONFIRMATION (HTF)"
i_use_htf       = input.bool(${c.useHtfFilter}, "Enable HTF Confirmation Filter", group=grp_htf, tooltip="Only trigger signals in agreement with Higher Timeframe trend")
i_htf_res       = input.timeframe("${c.htfTimeframe}", "Higher Timeframe Resolution", group=grp_htf)
i_htf_fast_ema  = input.int(${c.htfEmaFast}, "HTF Fast EMA Period", minval=1, group=grp_htf)
i_htf_slow_ema  = input.int(${c.htfEmaSlow}, "HTF Slow EMA Period", minval=1, group=grp_htf)

// --- Session Filters ---
grp_session = "3. TRADING SESSION FILTERS (UTC)"
i_use_london    = input.bool(${c.useLondonSession}, "Enable London Session Filter", group=grp_session)
i_london_hours  = input.string("${c.londonHours}", "London Hours (UTC)", group=grp_session, tooltip="Format: HHMM-HHMM:Days (e.g., 0800-1600:1234567)")
i_use_ny        = input.bool(${c.useNySession}, "Enable New York Session Filter", group=grp_session)
i_ny_hours      = input.string("${c.nyHours}", "New York Hours (UTC)", group=grp_session, tooltip="Format: HHMM-HHMM:Days (e.g., 1300-2100:1234567)")

// --- Minimum Confluence Score ---
grp_conf = "4. CONFLUENCE ENGINE & SCORING"
i_min_score     = input.int(${c.minConfluenceScore}, "Minimum Confluence Score (0-100)", minval=0, maxval=100, group=grp_conf, tooltip="Signal only generates if Confluence Score >= Min Score")
i_w_htf         = input.int(${c.weightHtfTrend}, "Weight: HTF Trend Match", minval=0, maxval=50, group=grp_conf)
i_w_session     = input.int(${c.weightSessionActive}, "Weight: In Active Session", minval=0, maxval=50, group=grp_conf)
i_w_vol         = input.int(${c.weightVolumeFilter}, "Weight: Volume > MA", minval=0, maxval=50, group=grp_conf)
i_w_osc         = input.int(${c.weightOscillator}, "Weight: Momentum Oscillator", minval=0, maxval=50, group=grp_conf)
i_w_adx         = input.int(${c.weightTrendStrength}, "Weight: ADX Trend Strength", minval=0, maxval=50, group=grp_conf)

// --- Strategy Specific Inputs ---
grp_st = "5. SUPERTREND + RSI PARAMETERS"
i_st_period     = input.int(${c.stAtrPeriod}, "Supertrend ATR Period", group=grp_st)
i_st_mult       = input.float(${c.stMultiplier}, "Supertrend Multiplier", group=grp_st)
i_rsi_period    = input.int(${c.rsiPeriod}, "RSI Period", group=grp_st)
i_rsi_ob        = input.int(${c.rsiOverbought}, "RSI Overbought Level", group=grp_st)
i_rsi_os        = input.int(${c.rsiOversold}, "RSI Oversold Level", group=grp_st)

grp_ema = "6. EMA + ADX PARAMETERS"
i_ema_fast      = input.int(${c.emaFastPeriod}, "Fast EMA Period", group=grp_ema)
i_ema_slow      = input.int(${c.emaSlowPeriod}, "Slow EMA Period", group=grp_ema)
i_adx_period    = input.int(${c.adxPeriod}, "ADX Smooth Period", group=grp_ema)
i_adx_thresh    = input.int(${c.adxThreshold}, "ADX Trend Threshold", group=grp_ema)

grp_bb = "7. RSI + BB / MACD PARAMETERS"
i_bb_period     = input.int(${c.bbPeriod}, "Bollinger Bands Period", group=grp_bb)
i_bb_mult       = input.float(${c.bbStdDev}, "Bollinger Bands StdDev", group=grp_bb)
i_macd_fast     = input.int(${c.macdFast}, "MACD Fast Period", group=grp_bb)
i_macd_slow     = input.int(${c.macdSlow}, "MACD Slow Period", group=grp_bb)
i_macd_sig      = input.int(${c.macdSignal}, "MACD Signal Period", group=grp_bb)

// --- Risk Management & Multi-TP ---
grp_risk = "8. RISK MANAGEMENT & MULTI-TP"
i_risk_mode     = input.string("${c.riskMode === 'atr' ? 'ATR Multiples' : c.riskMode === 'fixed_rr' ? 'Fixed Risk' : 'Percentage'}", "Risk Mode", options=["ATR Multiples", "Fixed Risk", "Percentage"], group=grp_risk)
i_atr_period    = input.int(${c.atrPeriod}, "ATR Risk Period", group=grp_risk)
i_sl_atr_mult   = input.float(${c.slAtrMult}, "SL ATR Multiplier", group=grp_risk)
i_tp1_r         = input.float(${c.tp1R}, "TP1 Risk Multiplier (R)", step=0.1, group=grp_risk)
i_tp2_r         = input.float(${c.tp2R}, "TP2 Risk Multiplier (R)", step=0.1, group=grp_risk)
i_tp3_r         = input.float(${c.tp3R}, "TP3 Risk Multiplier (R)", step=0.1, group=grp_risk)

// --- Trailing Stop Option ---
grp_trail = "9. TRAILING STOP OPTIONS"
i_use_trail     = input.bool(${c.useTrailingStop}, "Enable Trailing Stop", group=grp_trail)
i_trail_trigger = input.float(${c.trailTriggerR}, "Start Trailing After (R Profits)", group=grp_trail)
i_trail_atr_m   = input.float(${c.trailAtrMult}, "Trailing Distance (ATR Mult)", group=grp_trail)

// --- Dashboard & Visuals ---
grp_dash = "10. DASHBOARD & VISUALS"
i_show_dash     = input.bool(${c.showDashboard}, "Show Live Performance Dashboard", group=grp_dash)
i_dash_pos      = input.string("${c.dashboardPosition === 'top_right' ? 'Top Right' : c.dashboardPosition === 'top_left' ? 'Top Left' : c.dashboardPosition === 'bottom_right' ? 'Bottom Right' : 'Bottom Left'}", "Dashboard Position", options=["Top Right", "Top Left", "Bottom Right", "Bottom Left"], group=grp_dash)

// ============================================================================
// SECTION 2: TECHNICAL INDICATORS & HTF SECURITY
// ============================================================================

// --- Current Timeframe Calculations ---
atr_val = ta.atr(i_atr_period)
rsi_val = ta.rsi(close, i_rsi_period)

// Supertrend calculation
[st_value, st_direction] = ta.supertrend(i_st_mult, i_st_period) // st_direction: -1 = Bullish, 1 = Bearish

// EMA Crossover calculations
ema_fast_val = ta.ema(close, i_ema_fast)
ema_slow_val = ta.ema(close, i_ema_slow)
ema_bull_cross = ta.crossover(ema_fast_val, ema_slow_val)
ema_bear_cross = ta.crossunder(ema_fast_val, ema_slow_val)

// ADX calculation
[plus_di, minus_di, adx_val] = ta.dmi(i_adx_period, i_adx_period)

// Bollinger Bands & MACD calculations
[bb_middle, bb_upper, bb_lower] = ta.bb(close, i_bb_period, i_bb_mult)
[macd_line, macd_signal, macd_hist] = ta.macd(close, i_macd_fast, i_macd_slow, i_macd_sig)

// Volume MA
vol_ma = ta.sma(volume, 20)
vol_confirmed = volume > vol_ma

// --- HTF Security Request (NON-REPAINTING GUARANTEE) ---
// Using lookahead_off and indexing closed bar [1] to strictly eliminate lookahead repainting!
f_htf_calc() =>
    fast = ta.ema(close, i_htf_fast_ema)
    slow = ta.ema(close, i_htf_slow_ema)
    fast > slow ? 1 : fast < slow ? -1 : 0

htf_bias_raw = request.security(syminfo.tickerid, i_htf_res, f_htf_calc()[1], barmerge.gaps_off, barmerge.lookahead_off)
htf_bias_str = htf_bias_raw == 1 ? "BULLISH" : htf_bias_raw == -1 ? "BEARISH" : "NEUTRAL"

// --- Session Filter Check ---
in_london = not na(time(timeframe.period, i_london_hours))
in_ny     = not na(time(timeframe.period, i_ny_hours))

session_active = (i_use_london and in_london) or (i_use_ny and in_ny) or (not i_use_london and not i_use_ny)
session_str = (in_london and in_ny) ? "London + NY" : in_london ? "London" : in_ny ? "New York" : "Off-Hours"

// ============================================================================
// SECTION 3: SIGNAL EVALUATION & CONFLUENCE ENGINE
// ============================================================================

// Base Signal Triggers based on Selected Logic Mode
bool base_buy  = false
bool base_sell = false

if i_strategy_mode == "Supertrend + RSI"
    // Supertrend turned bullish (-1) & RSI above 50 but not overbought
    st_turned_bull = ta.crossunder(st_direction, 0)
    st_turned_bear = ta.crossover(st_direction, 0)
    base_buy  := (st_direction == -1 and st_turned_bull) and (rsi_val > 45 and rsi_val < i_rsi_ob)
    base_sell := (st_direction == 1 and st_turned_bear)  and (rsi_val < 55 and rsi_val > i_rsi_os)

else if i_strategy_mode == "EMA Crossover + ADX"
    // Fast EMA crosses Slow EMA & ADX is strong (> threshold)
    base_buy  := ema_bull_cross and (adx_val >= i_adx_thresh)
    base_sell := ema_bear_cross and (adx_val >= i_adx_thresh)

else if i_strategy_mode == "RSI + BB / MACD"
    // Price bounce off lower/upper BB + RSI + MACD momentum confirmation
    base_buy  := (close[1] <= bb_lower[1] and close > bb_lower) and (rsi_val < 40) and (macd_hist > macd_hist[1])
    base_sell := (close[1] >= bb_upper[1] and close < bb_upper) and (rsi_val > 60) and (macd_hist < macd_hist[1])

// --- Confluence Scoring Calculation ---
int score_buy  = 0
int score_sell = 0

// HTF Alignment
if htf_bias_raw == 1
    score_buy += i_w_htf
if htf_bias_raw == -1
    score_sell += i_w_htf

// Session Filter
if session_active
    score_buy  += i_w_session
    score_sell += i_w_session

// Volume Confirmation
if vol_confirmed
    score_buy  += i_w_vol
    score_sell += i_w_vol

// Oscillator/Momentum Score
if rsi_val > 50 and rsi_val < i_rsi_ob
    score_buy  += i_w_osc
if rsi_val < 50 and rsi_val > i_rsi_os
    score_sell += i_w_osc

// Trend Strength ADX
if adx_val >= i_adx_thresh
    score_buy  += i_w_adx
    score_sell += i_w_adx

// Final Filter Conditions
bool htf_pass_buy  = not i_use_htf or (htf_bias_raw == 1)
bool htf_pass_sell = not i_use_htf or (htf_bias_raw == -1)

// CONFIRMED BAR ONLY (barstate.isconfirmed) TO ENSURE NO REPAINTING
valid_buy  = barstate.isconfirmed and base_buy  and htf_pass_buy  and session_active and (score_buy >= i_min_score)
valid_sell = barstate.isconfirmed and base_sell and htf_pass_sell and session_active and (score_sell >= i_min_score)

current_score = valid_buy ? score_buy : valid_sell ? score_sell : math.max(score_buy, score_sell)

// ============================================================================
// SECTION 4: HISTORICAL TRACKING & STATE MACHINE (NON-REPAINTING)
// ============================================================================

// State variables for open position tracking
var int   pos_dir      = 0      // 0 = Flat, 1 = Long, -1 = Short
var float entry_price  = 0.0
var float sl_price     = 0.0
var float tp1_price    = 0.0
var float tp2_price    = 0.0
var float tp3_price    = 0.0
var bool  tp1_hit      = false
var bool  tp2_hit      = false
var bool  tp3_hit      = false
var float active_trail = 0.0

// Historical Performance Counters
var int   total_signals = 0
var int   total_wins    = 0
var int   total_losses  = 0
var float total_r_gained= 0.0

// Handle active trade updates and target/stop checks
if pos_dir == 1 // LONG ACTIVE
    // Check Trailing Stop Update
    if i_use_trail
        float dist_in_r = (high - entry_price) / (entry_price - sl_price)
        if dist_in_r >= i_trail_trigger
            float new_trail = high - (atr_val * i_trail_atr_m)
            active_trail := math.max(active_trail, new_trail)

    // Check TP Hits
    if high >= tp1_price and not tp1_hit
        tp1_hit := true
    if high >= tp2_price and not tp2_hit
        tp2_hit := true
    if high >= tp3_price and not tp3_hit
        tp3_hit := true
        pos_dir := 0 // Close signal on TP3
        total_wins += 1
        total_r_gained += i_tp3_r

    // Check SL or Trailing SL hit
    effective_sl = active_trail > 0 ? math.max(sl_price, active_trail) : sl_price
    if pos_dir == 1 and low <= effective_sl
        if tp1_hit or tp2_hit
            total_wins += 1
            total_r_gained += tp2_hit ? i_tp2_r : i_tp1_r
        else
            total_losses += 1
            total_r_gained -= 1.0
        pos_dir := 0 // Closed out

else if pos_dir == -1 // SHORT ACTIVE
    // Check Trailing Stop Update
    if i_use_trail
        float dist_in_r = (entry_price - low) / (sl_price - entry_price)
        if dist_in_r >= i_trail_trigger
            float new_trail = low + (atr_val * i_trail_atr_m)
            active_trail := active_trail == 0 ? new_trail : math.min(active_trail, new_trail)

    // Check TP Hits
    if low <= tp1_price and not tp1_hit
        tp1_hit := true
    if low <= tp2_price and not tp2_hit
        tp2_hit := true
    if low <= tp3_price and not tp3_hit
        tp3_hit := true
        pos_dir := 0 // Close signal on TP3
        total_wins += 1
        total_r_gained += i_tp3_r

    // Check SL or Trailing SL hit
    effective_sl = active_trail > 0 ? math.min(sl_price, active_trail) : sl_price
    if pos_dir == -1 and high >= effective_sl
        if tp1_hit or tp2_hit
            total_wins += 1
            total_r_gained += tp2_hit ? i_tp2_r : i_tp1_r
        else
            total_losses += 1
            total_r_gained -= 1.0
        pos_dir := 0 // Closed out

// Open New Signal if Flat
if pos_dir == 0
    if valid_buy
        pos_dir     := 1
        entry_price := close
        float risk   = atr_val * i_sl_atr_mult
        sl_price    := entry_price - risk
        tp1_price   := entry_price + (risk * i_tp1_r)
        tp2_price   := entry_price + (risk * i_tp2_r)
        tp3_price   := entry_price + (risk * i_tp3_r)
        tp1_hit     := false
        tp2_hit     := false
        tp3_hit     := false
        active_trail:= 0.0
        total_signals += 1

    else if valid_sell
        pos_dir     := -1
        entry_price := close
        float risk   = atr_val * i_sl_atr_mult
        sl_price    := entry_price + risk
        tp1_price   := entry_price - (risk * i_tp1_r)
        tp2_price   := entry_price - (risk * i_tp2_r)
        tp3_price   := entry_price - (risk * i_tp3_r)
        tp1_hit     := false
        tp2_hit     := false
        tp3_hit     := false
        active_trail:= 0.0
        total_signals += 1

// ============================================================================
// SECTION 5: CHART PLOTS, ARROWS & LEVEL LINES
// ============================================================================

// Plot Buy / Sell Arrows & Labels
plotshape(valid_buy,  title="Buy Signal Arrow",  style=shape.triangleup,   location=location.belowbar, color=color.new(color.green, 0), size=size.normal)
plotshape(valid_sell, title="Sell Signal Arrow", style=shape.triangledown, location=location.abovebar, color=color.new(color.red, 0),   size=size.normal)

if valid_buy
    label.new(bar_index, low - (atr_val * 0.5), "BUY (" + str.tostring(score_buy) + " pts)", color=color.green, style=label.style_label_up, textcolor=color.white)
if valid_sell
    label.new(bar_index, high + (atr_val * 0.5), "SELL (" + str.tostring(score_sell) + " pts)", color=color.red, style=label.style_label_down, textcolor=color.white)

// Plot Entry, SL, and TP Target Price Lines when active
plot(pos_dir != 0 ? entry_price : na, "Signal Entry Level", color=color.blue, linewidth=1, style=plot.style_linebr)
plot(pos_dir != 0 ? sl_price : na,    "Stop Loss Level",   color=color.red,  linewidth=2, style=plot.style_linebr)
plot(pos_dir != 0 ? tp1_price : na,   "Take Profit 1 (TP1)", color=color.new(color.lime, 30), linewidth=1, style=plot.style_linebr)
plot(pos_dir != 0 ? tp2_price : na,   "Take Profit 2 (TP2)", color=color.new(color.lime, 10), linewidth=1, style=plot.style_linebr)
plot(pos_dir != 0 ? tp3_price : na,   "Take Profit 3 (TP3)", color=color.green, linewidth=2, style=plot.style_linebr)

// Plot Trailing Stop if Active
plot(pos_dir != 0 and active_trail > 0 ? active_trail : na, "Active Trailing SL", color=color.orange, linewidth=2, style=plot.style_linebr)

// ============================================================================
// SECTION 6: LIVE MOVABLE PERFORMANCE DASHBOARD
// ============================================================================

pos_table = i_dash_pos == "Top Right" ? position.top_right : i_dash_pos == "Top Left" ? position.top_left : i_dash_pos == "Bottom Right" ? position.bottom_right : position.bottom_left

var table dash = table.new(pos_table, 2, 10, bgcolor=color.new(color.black, 15), border_width=1, border_color=color.gray)

if barstate.islast and i_show_dash
    int resolved_trades = total_wins + total_losses
    float win_rate = resolved_trades > 0 ? (total_wins / resolved_trades) * 100.0 : 0.0
    float avg_r = resolved_trades > 0 ? total_r_gained / resolved_trades : 0.0

    color win_color = win_rate >= 55.0 ? color.green : win_rate >= 40.0 ? color.orange : color.red
    
    // Header
    table.cell(dash, 0, 0, "${c.scriptTitle}", text_color=color.white, bgcolor=color.navy, text_size=size.small)
    table.cell(dash, 1, 0, "STATS", text_color=color.white, bgcolor=color.navy, text_size=size.small)

    // Signals Count
    table.cell(dash, 0, 1, "Total Signals / Wins / Losses", text_color=color.lightgray, text_size=size.small)
    table.cell(dash, 1, 1, str.tostring(total_signals) + " | " + str.tostring(total_wins) + "W | " + str.tostring(total_losses) + "L", text_color=color.white, text_size=size.small)

    // Win Rate %
    table.cell(dash, 0, 2, "Win Rate %", text_color=color.lightgray, text_size=size.small)
    table.cell(dash, 1, 2, str.tostring(win_rate, "#.1") + "%", text_color=win_color, text_size=size.small)

    // Avg R Multiplier
    table.cell(dash, 0, 3, "Average R Return", text_color=color.lightgray, text_size=size.small)
    table.cell(dash, 1, 3, str.tostring(avg_r, "+#.2") + " R", text_color=avg_r >= 0 ? color.green : color.red, text_size=size.small)

    // Current Trade Status
    string status_str = pos_dir == 1 ? "LONG ACTIVE" : pos_dir == -1 ? "SHORT ACTIVE" : "PENDING SETUP"
    color status_col  = pos_dir == 1 ? color.green : pos_dir == -1 ? color.red : color.gray
    table.cell(dash, 0, 4, "Current Position Status", text_color=color.lightgray, text_size=size.small)
    table.cell(dash, 1, 4, status_str, text_color=status_col, text_size=size.small)

    // HTF Bias
    color htf_col = htf_bias_raw == 1 ? color.green : htf_bias_raw == -1 ? color.red : color.orange
    table.cell(dash, 0, 5, "HTF Bias (" + i_htf_res + ")", text_color=color.lightgray, text_size=size.small)
    table.cell(dash, 1, 5, htf_bias_str, text_color=htf_col, text_size=size.small)

    // Confluence Score
    table.cell(dash, 0, 6, "Current Confluence Score", text_color=color.lightgray, text_size=size.small)
    table.cell(dash, 1, 6, str.tostring(current_score) + " / 100", text_color=current_score >= i_min_score ? color.green : color.orange, text_size=size.small)

    // Active Trading Session
    table.cell(dash, 0, 7, "Active Session", text_color=color.lightgray, text_size=size.small)
    table.cell(dash, 1, 7, session_str, text_color=session_active ? color.lime : color.gray, text_size=size.small)

// ============================================================================
// SECTION 7: TRADINGVIEW SOUND ALERTS & NOTIFICATIONS
// ============================================================================

// Build Alert Payload Message string containing all key details
alert_msg_buy = "${c.customAlertPrefix} BUY SIGNAL GENERATED\\n" +
  "Symbol: " + syminfo.ticker + "\\n" +
  "Timeframe: " + timeframe.period + "\\n" +
  "Direction: BUY\\n" +
  "Entry: " + str.tostring(close) + "\\n" +
  "SL: " + str.tostring(close - (atr_val * i_sl_atr_mult)) + "\\n" +
  "TP1: " + str.tostring(close + (atr_val * i_sl_atr_mult * i_tp1_r)) + "\\n" +
  "TP2: " + str.tostring(close + (atr_val * i_sl_atr_mult * i_tp2_r)) + "\\n" +
  "TP3: " + str.tostring(close + (atr_val * i_sl_atr_mult * i_tp3_r)) + "\\n" +
  "Risk:Reward: 1:" + str.tostring(i_tp3_r) + "\\n" +
  "HTF Bias: " + htf_bias_str + "\\n" +
  "Confluence Score: " + str.tostring(score_buy) + "/100\\n" +
  "Session: " + session_str + "\\n" +
  "Time: " + str.format("{0,date,yyyy-MM-dd HH:mm:ss}", timenow)

alert_msg_sell = "${c.customAlertPrefix} SELL SIGNAL GENERATED\\n" +
  "Symbol: " + syminfo.ticker + "\\n" +
  "Timeframe: " + timeframe.period + "\\n" +
  "Direction: SELL\\n" +
  "Entry: " + str.tostring(close) + "\\n" +
  "SL: " + str.tostring(close + (atr_val * i_sl_atr_mult)) + "\\n" +
  "TP1: " + str.tostring(close - (atr_val * i_sl_atr_mult * i_tp1_r)) + "\\n" +
  "TP2: " + str.tostring(close - (atr_val * i_sl_atr_mult * i_tp2_r)) + "\\n" +
  "TP3: " + str.tostring(close - (atr_val * i_sl_atr_mult * i_tp3_r)) + "\\n" +
  "Risk:Reward: 1:" + str.tostring(i_tp3_r) + "\\n" +
  "HTF Bias: " + htf_bias_str + "\\n" +
  "Confluence Score: " + str.tostring(score_sell) + "/100\\n" +
  "Session: " + session_str + "\\n" +
  "Time: " + str.format("{0,date,yyyy-MM-dd HH:mm:ss}", timenow)

// Fire native alert() on confirmed bar
if valid_buy
    alert(alert_msg_buy, alert.freq_once_per_bar_close)
if valid_sell
    alert(alert_msg_sell, alert.freq_once_per_bar_close)

// TradingView standard alertcondition() hooks for GUI setup
alertcondition(valid_buy,  title="Buy Signal Alert",  message="BUY SIGNAL DETECTED")
alertcondition(valid_sell, title="Sell Signal Alert", message="SELL SIGNAL DETECTED")
alertcondition(valid_buy or valid_sell, title="Any Signal Alert", message="TRADING SIGNAL DETECTED")
`;
}
