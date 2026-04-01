import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GoldPrice } from '../types';
import { colors } from '../theme/colors';

interface GoldPriceCardProps {
  price: GoldPrice;
}

function fmtPrice(n: number) {
  return n?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—';
}

function fmtPct(n: number) {
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n?.toFixed(2)}%`;
}

export function GoldPriceCard({ price }: GoldPriceCardProps) {
  const isUp = (price.changePct ?? 0) >= 0;
  const changeColor = isUp ? colors.bull : colors.bear;

  // Day range progress (where in the H-L range is current price)
  const range = (price.high ?? 0) - (price.low ?? 0);
  const progress = range > 0 ? ((price.price - price.low) / range) * 100 : 50;

  return (
    <View style={s.container}>
      {/* Main price row */}
      <View style={s.priceRow}>
        <View>
          <Text style={s.metalLabel}>XAU / USD</Text>
          <Text style={s.price}>${fmtPrice(price.price)}</Text>
        </View>
        <View style={s.changeCol}>
          <View style={[s.changeBadge, { backgroundColor: changeColor + '22', borderColor: changeColor + '55' }]}>
            <Text style={[s.changePct, { color: changeColor }]}>
              {fmtPct(price.changePct)}
            </Text>
          </View>
          <Text style={[s.changeAbs, { color: changeColor }]}>
            {price.change >= 0 ? '+' : ''}{fmtPrice(price.change)}
          </Text>
        </View>
      </View>

      {/* Day range bar */}
      <View style={s.rangeSection}>
        <View style={s.rangeLabels}>
          <Text style={s.rangeText}>L ${fmtPrice(price.low)}</Text>
          <Text style={s.rangeMid}>DAY RANGE</Text>
          <Text style={s.rangeText}>H ${fmtPrice(price.high)}</Text>
        </View>
        <View style={s.rangeTrack}>
          <View style={[s.rangeFill, { width: `${Math.min(100, Math.max(0, progress))}%` }]} />
          <View style={[s.rangeThumb, { left: `${Math.min(98, Math.max(0, progress))}%` }]} />
        </View>
      </View>

      {/* Metrics grid */}
      <View style={s.metrics}>
        <MetricItem label="OPEN" value={`$${fmtPrice(price.open)}`} />
        <MetricItem label="PREV CLOSE" value={`$${fmtPrice(price.prevClose)}`} />
        <MetricItem label="BID" value={`$${fmtPrice(price.bid)}`} />
        <MetricItem label="ASK" value={`$${fmtPrice(price.ask)}`} />
      </View>

      {/* Gram prices */}
      <View style={s.gramRow}>
        <GramItem label="24K /g" value={price.priceGram24k} />
        <GramItem label="22K /g" value={price.priceGram22k} />
        <GramItem label="18K /g" value={price.priceGram18k} />
      </View>
    </View>
  );
}

function MetricItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.metricItem}>
      <Text style={s.metricLabel}>{label}</Text>
      <Text style={s.metricValue}>{value}</Text>
    </View>
  );
}

function GramItem({ label, value }: { label: string; value: number }) {
  return (
    <View style={s.gramItem}>
      <Text style={s.gramLabel}>{label}</Text>
      <Text style={s.gramValue}>${value?.toFixed(2)}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },

  // Price row
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  metalLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 2,
    marginBottom: 4,
  },
  price: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  changeCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  changeBadge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  changePct: {
    fontSize: 16,
    fontWeight: '800',
  },
  changeAbs: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Range bar
  rangeSection: {
    marginBottom: 16,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  rangeText: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600',
  },
  rangeMid: {
    fontSize: 9,
    color: colors.textMuted,
    letterSpacing: 1,
    fontWeight: '700',
  },
  rangeTrack: {
    height: 4,
    backgroundColor: colors.surface,
    borderRadius: 2,
    overflow: 'visible',
    position: 'relative',
  },
  rangeFill: {
    height: '100%',
    backgroundColor: colors.gold,
    borderRadius: 2,
  },
  rangeThumb: {
    position: 'absolute',
    top: -3,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.goldBright,
    borderWidth: 2,
    borderColor: colors.bg,
    marginLeft: -5,
  },

  // Metrics
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  metricItem: {
    flex: 1,
    minWidth: '40%',
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
  },
  metricLabel: {
    fontSize: 9,
    color: colors.textMuted,
    letterSpacing: 1,
    fontWeight: '700',
    marginBottom: 3,
  },
  metricValue: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },

  // Gram prices
  gramRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gramItem: {
    flex: 1,
    backgroundColor: colors.goldDim,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  gramLabel: {
    fontSize: 9,
    color: colors.gold,
    letterSpacing: 0.8,
    fontWeight: '700',
    marginBottom: 2,
  },
  gramValue: {
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '700',
  },
});
