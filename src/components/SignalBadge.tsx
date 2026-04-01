import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TradeSignal } from '../types';
import { colors } from '../theme/colors';

// ─── Trade Signal Badge ────────────────────────────────────────────────────────
interface SignalBadgeProps {
  signal: TradeSignal;
  strength?: number;
}

function getSignalStyle(signal: TradeSignal) {
  switch (signal) {
    case 'STRONG BUY':  return { bg: colors.bull, text: '#000', label: 'STRONG BUY' };
    case 'BUY':         return { bg: colors.bull + 'CC', text: '#000', label: 'BUY' };
    case 'SELL':        return { bg: colors.bear + 'CC', text: '#FFF', label: 'SELL' };
    case 'STRONG SELL': return { bg: colors.bear, text: '#FFF', label: 'STRONG SELL' };
    default:            return { bg: colors.neutral, text: '#000', label: 'WAIT' };
  }
}

export function SignalBadge({ signal, strength }: SignalBadgeProps) {
  const style = getSignalStyle(signal);
  return (
    <View style={[s.container, { backgroundColor: style.bg }]}>
      <Text style={[s.label, { color: style.text }]}>{style.label}</Text>
      {strength !== undefined && (
        <Text style={[s.strength, { color: style.text }]}>{strength}%</Text>
      )}
    </View>
  );
}

// ─── Direction Badge ──────────────────────────────────────────────────────────
interface DirectionBadgeProps {
  direction: 'Bullish' | 'Bearish' | 'Neutral';
  timeframe: string;
  confidence?: number;
}

const directionColors = {
  Bullish: colors.bull,
  Bearish: colors.bear,
  Neutral: colors.neutral,
};

export function DirectionBadge({ direction, timeframe, confidence }: DirectionBadgeProps) {
  const color = directionColors[direction] ?? colors.textSecondary;
  return (
    <View style={[s.pill, { borderColor: color, backgroundColor: color + '18' }]}>
      <Text style={[s.pillLabel, { color: colors.textMuted }]}>{timeframe}</Text>
      <Text style={[s.pillDir, { color }]}>{direction.toUpperCase()}</Text>
      {confidence !== undefined && (
        <Text style={[s.pillConf, { color }]}>{confidence}%</Text>
      )}
    </View>
  );
}

// ─── Impact Score Badge ───────────────────────────────────────────────────────
interface ImpactBadgeProps {
  score: number;
}

export function ImpactBadge({ score }: ImpactBadgeProps) {
  const color =
    score > 0 ? colors.bull :
    score < 0 ? colors.bear :
    colors.textMuted;
  const label = score > 0 ? `+${score}` : `${score}`;
  return (
    <View style={[s.impactBadge, { borderColor: color + '66', backgroundColor: color + '18' }]}>
      <Text style={[s.impactText, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Sentiment Badge ──────────────────────────────────────────────────────────
interface SentimentBadgeProps {
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
}

export function SentimentBadge({ sentiment }: SentimentBadgeProps) {
  const color = directionColors[sentiment] ?? colors.textSecondary;
  return (
    <View style={[s.pill, { borderColor: color }]}>
      <Text style={[s.pillText, { color }]}>{sentiment.toUpperCase()}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  label: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  strength: {
    fontSize: 15,
    fontWeight: '700',
    opacity: 0.8,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  pillLabel: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 1,
  },
  pillDir: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  pillConf: {
    fontSize: 10,
    fontWeight: '600',
    opacity: 0.8,
    marginTop: 1,
  },
  impactBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  impactText: {
    fontSize: 12,
    fontWeight: '800',
  },
});
