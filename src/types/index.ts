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

// ─── Full Gold Signal ─────────────────────────────────────────────────────────
export interface GoldSignal {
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
  tradeSignal: TradeSignal;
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
  generatedAt: string;
}

// ─── News Response ────────────────────────────────────────────────────────────
export interface GoldNewsResponse {
  articles: GoldNewsArticle[];
}
