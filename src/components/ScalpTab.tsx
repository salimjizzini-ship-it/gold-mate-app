import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { ScalpResponse, ScalpStrategy, ScalpStrategyId, ScalpIndicators } from '../types';
import { colors } from '../theme/colors';
import { ScalpChart } from './ScalpChart';

interface ScalpTabProps {
  data: ScalpResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

// ─── Strategy meta ─────────────────────────────────────────────────────────────
const STRATEGY_META: Record<ScalpStrategyId, { icon: string; color: string }> = {
  MOMENTUM:           { icon: '⚡', color: '#F5C518' },
  SUPPORT_RESISTANCE: { icon: '📐', color: '#4F8EF7' },
  RSI_MACD:           { icon: '📊', color: '#9B59B6' },
  VOLATILITY_ATR:     { icon: '🌊', color: '#E67E22' },
  VWAP:               { icon: '⚖️', color: '#1ABC9C' },
};

function fmtPrice(n?: number) {
  if (!n) return '—';
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function signalColor(s: string) {
  if (s === 'BUY')  return colors.bull;
  if (s === 'SELL') return colors.bear;
  return colors.neutral;
}

// ─── Indicator strip ───────────────────────────────────────────────────────────
function IndicatorStrip({ ind }: { ind: ScalpIndicators }) {
  const rsiColor = ind.rsi > 70 ? colors.bear : ind.rsi < 30 ? colors.bull : colors.neutral;
  const macdColor = ind.macd >= 0 ? colors.bull : colors.bear;
  const momColor  = ind.momentum >= 0 ? colors.bull : colors.bear;
  const vwapColor = colors.accent;

  return (
    <View style={is.container}>
      <IndCell label="RSI"      value={ind.rsi?.toFixed(1)}       color={rsiColor} />
      <IndCell label="MACD"     value={(ind.macd >= 0 ? '+' : '') + ind.macd?.toFixed(2)} color={macdColor} />
      <IndCell label="MOM"      value={(ind.momentum >= 0 ? '+' : '') + ind.momentum?.toFixed(2)} color={momColor} />
      <IndCell label="ATR"      value={ind.atr?.toFixed(2)}        color={colors.textSecondary} />
      <IndCell label="VWAP"     value={fmtPrice(ind.vwap)}         color={vwapColor} />
      <IndCell label="SPREAD"   value={ind.spread?.toFixed(2)}     color={colors.textMuted} />
    </View>
  );
}
function IndCell({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={is.cell}>
      <Text style={is.label}>{label}</Text>
      <Text style={[is.value, { color }]}>{value}</Text>
    </View>
  );
}
const is = StyleSheet.create({
  container: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 6,
    backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginBottom: 14,
    borderWidth: 1, borderColor: colors.cardBorder,
  },
  cell: { alignItems: 'center', minWidth: '28%', flex: 1 },
  label: { fontSize: 9, color: colors.textMuted, fontWeight: '700', letterSpacing: 1, marginBottom: 2 },
  value: { fontSize: 13, fontWeight: '800' },
});

// ─── Strategy Card ─────────────────────────────────────────────────────────────
function StrategyCard({ strategy, isBest }: { strategy: ScalpStrategy; isBest: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const meta = STRATEGY_META[strategy.id] ?? { icon: '◆', color: colors.accent };
  const sColor = signalColor(strategy.signal);

  return (
    <TouchableOpacity
      style={[sc.card, isBest && { borderColor: meta.color + '88' }]}
      activeOpacity={0.85}
      onPress={() => setExpanded((v) => !v)}
    >
      {/* Header */}
      <View style={sc.header}>
        <View style={sc.headerLeft}>
          <Text style={sc.icon}>{meta.icon}</Text>
          <View>
            <Text style={[sc.title, { color: meta.color }]}>{strategy.title}</Text>
            {isBest && <Text style={sc.bestBadge}>★ BEST SETUP</Text>}
          </View>
        </View>
        <View style={sc.headerRight}>
          <View style={[sc.signalBadge, { backgroundColor: sColor + '22', borderColor: sColor + '66' }]}>
            <Text style={[sc.signalText, { color: sColor }]}>{strategy.signal}</Text>
          </View>
          <Text style={[sc.certainty, { color: sColor }]}>{strategy.certainty}%</Text>
        </View>
      </View>

      {/* Key indicator line (always visible) */}
      <Text style={sc.indLine} numberOfLines={1}>{strategy.keyIndicatorValues}</Text>

      {/* Expanded detail */}
      {expanded && (
        <View style={sc.detail}>
          {strategy.signal !== 'WAIT' ? (
            <View style={sc.priceGrid}>
              <PriceCell label="ENTRY"    value={fmtPrice(strategy.entryPrice)} color={colors.textPrimary} />
              <PriceCell label="STOP"     value={fmtPrice(strategy.stopLoss)}   color={colors.bear} />
              <PriceCell label="TARGET"   value={fmtPrice(strategy.takeProfit)} color={colors.bull} />
              <PriceCell label="RR"       value={strategy.riskReward}           color={colors.accent} />
            </View>
          ) : null}

          <Text style={sc.summary}>{strategy.summary}</Text>

          {strategy.invalidationLevel ? (
            <View style={sc.invalidRow}>
              <Text style={sc.invalidLabel}>⚡ INVALIDATION</Text>
              <Text style={sc.invalidValue}>{fmtPrice(strategy.invalidationLevel)}</Text>
            </View>
          ) : null}
        </View>
      )}

      <Text style={sc.tapHint}>{expanded ? '▲ collapse' : '▼ tap to expand'}</Text>
    </TouchableOpacity>
  );
}

function PriceCell({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={sc.priceCell}>
      <Text style={sc.priceCellLabel}>{label}</Text>
      <Text style={[sc.priceCellValue, { color }]}>{value}</Text>
    </View>
  );
}

const sc = StyleSheet.create({
  card: {
    backgroundColor: colors.card, borderRadius: 12, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: colors.cardBorder,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  icon: { fontSize: 22 },
  title: { fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },
  bestBadge: { fontSize: 9, color: colors.gold, fontWeight: '700', letterSpacing: 0.5, marginTop: 1 },
  headerRight: { alignItems: 'flex-end', gap: 3 },
  signalBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  signalText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  certainty: { fontSize: 11, fontWeight: '700' },
  indLine: { fontSize: 10, color: colors.textMuted, marginBottom: 4 },
  detail: { marginTop: 10 },
  priceGrid: {
    flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 8,
    padding: 10, marginBottom: 10, gap: 4,
  },
  priceCell: { flex: 1, alignItems: 'center' },
  priceCellLabel: { fontSize: 9, color: colors.textMuted, fontWeight: '700', letterSpacing: 0.8, marginBottom: 2 },
  priceCellValue: { fontSize: 12, fontWeight: '800' },
  summary: { fontSize: 12, color: colors.textSecondary, lineHeight: 18, marginBottom: 8 },
  invalidRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.cardBorder },
  invalidLabel: { fontSize: 10, color: colors.neutral, fontWeight: '700' },
  invalidValue: { fontSize: 13, fontWeight: '800', color: colors.neutral },
  tapHint: { fontSize: 9, color: colors.textMuted, textAlign: 'center', marginTop: 6 },
});

// ─── Ticks quality bar ─────────────────────────────────────────────────────────
function DataQualityBar({ ticks }: { ticks: number }) {
  const quality = Math.min(100, Math.round((ticks / 60) * 100));
  const label = ticks < 5 ? 'Warming up...' : ticks < 20 ? 'Building history' : ticks < 50 ? 'Good' : 'Excellent';
  const color = ticks < 5 ? colors.bear : ticks < 20 ? colors.neutral : colors.bull;
  return (
    <View style={dq.container}>
      <View style={dq.row}>
        <Text style={dq.label}>DATA QUALITY  ·  {ticks} ticks  ·  {label}</Text>
        <Text style={[dq.pct, { color }]}>{quality}%</Text>
      </View>
      <View style={dq.track}>
        <View style={[dq.fill, { width: `${quality}%` as any, backgroundColor: color }]} />
      </View>
      {ticks < 10 && (
        <Text style={dq.hint}>Indicators improve as more price ticks accumulate. Refresh to add ticks.</Text>
      )}
    </View>
  );
}
const dq = StyleSheet.create({
  container: { marginBottom: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { fontSize: 9, color: colors.textMuted, fontWeight: '700', letterSpacing: 0.8 },
  pct: { fontSize: 9, fontWeight: '800' },
  track: { height: 3, backgroundColor: colors.surface, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
  hint: { fontSize: 10, color: colors.neutral, marginTop: 4, fontStyle: 'italic' },
});

// ─── Main ScalpTab ─────────────────────────────────────────────────────────────
export function ScalpTab({ data, loading, error, onRefresh }: ScalpTabProps) {
  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={colors.gold} />
        <Text style={s.loadingText}>
          Calculating RSI · MACD · ATR · VWAP → generating 5 scalp setups...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.errorBox}>
        <Text style={s.errorText}>{error}</Text>
        <TouchableOpacity style={s.retryBtn} onPress={onRefresh}>
          <Text style={s.retryText}>↻ Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!data?.analysis) {
    return (
      <View style={s.center}>
        <Text style={s.emptyIcon}>📈</Text>
        <Text style={s.emptyTitle}>5 Scalping Strategies</Text>
        <Text style={s.emptyText}>
          Tap REFRESH to run Momentum, S/R, RSI/MACD, ATR, and VWAP analyses on live gold price data.
        </Text>
        <TouchableOpacity style={s.loadBtn} onPress={onRefresh}>
          <Text style={s.loadBtnText}>⬡ RUN SCALP ANALYSIS</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { analysis, indicators, ticksAvailable } = data;
  const candles = data.candles ?? [];
  const bestStrategy = analysis.strategies.find((s) => s.id === analysis.bestSetup);
  const biasColor = analysis.overallScalpBias === 'Bullish' ? colors.bull
    : analysis.overallScalpBias === 'Bearish' ? colors.bear : colors.neutral;

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Interactive candlestick chart */}
      <ScalpChart
        candles={candles}
        indicators={indicators}
        bestStrategy={bestStrategy}
      />

      {/* Overall bias */}
      <View style={[s.biasBanner, { borderColor: biasColor + '55', backgroundColor: biasColor + '12' }]}>
        <Text style={s.biasLabel}>OVERALL SCALP BIAS</Text>
        <Text style={[s.biasValue, { color: biasColor }]}>{analysis.overallScalpBias.toUpperCase()}</Text>
      </View>

      {/* Data quality */}
      <DataQualityBar ticks={ticksAvailable} />

      {/* Live indicator strip */}
      <IndicatorStrip ind={indicators} />

      {/* Strategy cards — best setup first */}
      {[...analysis.strategies]
        .sort((a, b) => (b.id === analysis.bestSetup ? 1 : 0) - (a.id === analysis.bestSetup ? 1 : 0))
        .map((strategy) => (
          <StrategyCard
            key={strategy.id}
            strategy={strategy}
            isBest={strategy.id === analysis.bestSetup}
          />
        ))}

      <Text style={s.disclaimer}>{analysis.disclaimer}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 40, paddingHorizontal: 20 },
  loadingText: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  emptyText: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  loadBtn: { backgroundColor: colors.gold, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 8 },
  loadBtnText: { fontSize: 13, fontWeight: '800', color: '#000', letterSpacing: 1 },
  errorBox: { backgroundColor: colors.bearDim, borderWidth: 1, borderColor: colors.bear + '55', borderRadius: 10, padding: 14, alignItems: 'center', gap: 10 },
  errorText: { color: colors.bear, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  retryBtn: { backgroundColor: colors.bear + '33', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 },
  retryText: { color: colors.bear, fontWeight: '700', fontSize: 13 },
  biasBanner: { borderRadius: 10, borderWidth: 1, padding: 14, alignItems: 'center', marginBottom: 14 },
  biasLabel: { fontSize: 9, fontWeight: '700', color: colors.textMuted, letterSpacing: 1.5, marginBottom: 4 },
  biasValue: { fontSize: 20, fontWeight: '800', letterSpacing: 2 },
  disclaimer: { fontSize: 10, color: colors.textMuted, lineHeight: 15, textAlign: 'center', marginTop: 4, marginBottom: 20, fontStyle: 'italic' },
});
