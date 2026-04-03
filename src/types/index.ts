// ─── Gold Price ───────────────────────────────────────────────────────────────
export interface GoldPrice {
  price: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  change: number;
  changePct: number;
  ask: number;
  bid: number;
  priceGram24k: number;
  priceGram22k: number;
  priceGram18k: number;
  currency: string;
  timestamp: number;
}

// ─── News ─────────────────────────────────────────────────────────────────────
export interface GoldNewsArticle {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
  tags: string[];
  impactScore: number;   // -3 to +3
  impactReason: string;
}

// ─── Tag Score ────────────────────────────────────────────────────────────────
export interface TagScore {
  tag: string;
  score: number;
  count: number;
  direction: 'Bullish' | 'Bearish' | 'Neutral';
}

// ─── Bias per Time Horizon ────────────────────────────────────────────────────
export interface TimeframeBias {
  direction: 'Bullish' | 'Bearish' | 'Neutral';
  confidence: number;
  reasoning: string;
}

// ─── Trade Signal ─────────────────────────────────────────────────────────────
export type TradeSignal = 'STRONG BUY' | 'BUY' | 'WAIT' | 'SELL' | 'STRONG SELL';
export type Timeframe = '1m' | '5m' | '30m' | '60m';

// ─── Full Gold Signal ─────────────────────────────────────────────────────────
export interface GoldSignal {
  timeframe: Timeframe;
  tradeSignal: TradeSignal;
  certainty: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskReward: string;
  entryReason: string;
  invalidationLevel: number;
  overallScore: number;
  biases: {
    '4h': TimeframeBias;
    '1d': TimeframeBias;
    '1w': TimeframeBias;
  };
  probabilityWeights: {
    bull: number;
    base: number;
    bear: number;
  };
  signalStrength: number;
  conditionalBias: string;
  keySupport: [number, number];
  keyResistance: [number, number];
  keyDrivers: string[];
  riskFactors: string[];
  macroContext: string;
  disclaimer: string;
}

// ─── Full Signal Response ─────────────────────────────────────────────────────
export interface GoldSignalResponse {
  price: GoldPrice;
  tagScores: TagScore[];
  signal: GoldSignal;
  articles: GoldNewsArticle[];
  timeframe: Timeframe;
  generatedAt: string;
}

// ─── News Response ────────────────────────────────────────────────────────────
export interface GoldNewsResponse {
  articles: GoldNewsArticle[];
}

// ─── Scalping ─────────────────────────────────────────────────────────────────
export type ScalpStrategyId =
  | 'MOMENTUM'
  | 'SUPPORT_RESISTANCE'
  | 'RSI_MACD'
  | 'VOLATILITY_ATR'
  | 'VWAP';

export interface ScalpStrategy {
  id: ScalpStrategyId;
  title: string;
  signal: 'BUY' | 'SELL' | 'WAIT';
  certainty: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskReward: string;
  summary: string;
  keyIndicatorValues: string;
  invalidationLevel: number;
}

export interface ScalpAnalysis {
  generatedAt: string;
  strategies: ScalpStrategy[];
  overallScalpBias: 'Bullish' | 'Bearish' | 'Neutral';
  bestSetup: ScalpStrategyId;
  disclaimer: string;
}

export interface ScalpIndicators {
  atr: number;
  momentum: number;
  rsi: number;
  macd: number;
  vwap: number;
  supports: number[];
  resistances: number[];
  rangePos: number;
  ticksAvailable: number;
  ema12: number;
  ema26: number;
  dayHigh: number;
  dayLow: number;
  dayOpen: number;
  prevClose: number;
  spread: number;
}

export interface ScalpCandle {
  time: number;   // Unix timestamp seconds (Lightweight Charts format)
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface ScalpResponse {
  price: GoldPrice;
  indicators: ScalpIndicators;
  analysis: ScalpAnalysis;
  candles: ScalpCandle[];
  ticksAvailable: number;
  generatedAt: string;
}
