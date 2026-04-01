import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, ActivityIndicator } from 'react-native';
import { GoldSignalResponse, TagScore } from '../types';
import { colors } from '../theme/colors';
import { SignalBadge, DirectionBadge } from './SignalBadge';

interface AISignalTabProps {
  data: GoldSignalResponse | null;
  loading: boolean;
  error: string | null;
}

export function AISignalTab({ data, loading, error }: AISignalTabProps) {
  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={colors.gold} />
        <Text style={s.loadingText}>Classifying news → scoring impact → generating signal...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.errorBox}>
        <Text style={s.errorText}>{error}</Text>
      </View>
    );
  }

  if (!data?.signal) {
    return (
      <View style={s.center}>
        <Text style={s.emptyIcon}>🤖</Text>
        <Text style={s.emptyTitle}>AI Gold Signal</Text>
        <Text style={s.emptyText}>
          Press REFRESH to fetch live data and generate a probability-weighted gold bias.
        </Text>
      </View>
    );
  }

  const { signal, tagScores } = data;

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Primary Trade Signal */}
      {signal.tradeSignal && (
        <View style={s.signalSection}>
          <SignalBadge signal={signal.tradeSignal} strength={signal.signalStrength} />
        </View>
      )}

      {/* Macro Context */}
      {signal.macroContext && (
        <View style={s.contextCard}>
          <Text style={s.sectionLabel}>MACRO CONTEXT</Text>
          <Text style={s.contextText}>{signal.macroContext}</Text>
        </View>
      )}

      {/* Timeframe Biases */}
      {signal.biases && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>PROBABILITY-WEIGHTED BIAS</Text>
          <View style={s.biasRow}>
            {Object.entries(signal.biases).map(([tf, bias]) => (
              <DirectionBadge
                key={tf}
                timeframe={tf}
                direction={bias.direction}
                confidence={bias.confidence}
              />
            ))}
          </View>
          {/* Reasoning per timeframe */}
          {Object.entries(signal.biases).map(([tf, bias]) => (
            <View key={tf} style={s.biasReasonRow}>
              <Text style={s.biasReasonTf}>{tf}</Text>
              <Text style={s.biasReasonText}>{bias.reasoning}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Probability Weights */}
      {signal.probabilityWeights && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>SCENARIO PROBABILITY</Text>
          <View style={s.probCard}>
            <ProbBar label="BULL" value={signal.probabilityWeights.bull} color={colors.bull} />
            <ProbBar label="BASE" value={signal.probabilityWeights.base} color={colors.accent} />
            <ProbBar label="BEAR" value={signal.probabilityWeights.bear} color={colors.bear} />
          </View>
        </View>
      )}

      {/* Conditional Bias */}
      {signal.conditionalBias && (
        <View style={s.conditionalCard}>
          <Text style={s.conditionalLabel}>CONDITIONAL TRIGGER</Text>
          <Text style={s.conditionalText}>{signal.conditionalBias}</Text>
        </View>
      )}

      {/* Key Levels */}
      {(signal.keySupport?.length || signal.keyResistance?.length) ? (
        <View style={s.section}>
          <Text style={s.sectionLabel}>KEY LEVELS</Text>
          <View style={s.levelsRow}>
            <View style={[s.levelBox, { borderColor: colors.bull + '55' }]}>
              <Text style={[s.levelLabel, { color: colors.bull }]}>SUPPORT</Text>
              {signal.keySupport?.map((l, i) => (
                <Text key={i} style={s.levelValue}>${l?.toLocaleString()}</Text>
              ))}
            </View>
            <View style={[s.levelBox, { borderColor: colors.bear + '55' }]}>
              <Text style={[s.levelLabel, { color: colors.bear }]}>RESISTANCE</Text>
              {signal.keyResistance?.map((l, i) => (
                <Text key={i} style={s.levelValue}>${l?.toLocaleString()}</Text>
              ))}
            </View>
          </View>
        </View>
      ) : null}

      {/* Tag Score Breakdown */}
      {tagScores?.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>MACRO FACTOR SCORES</Text>
          {tagScores.map((ts) => (
            <TagScoreRow key={ts.tag} ts={ts} />
          ))}
        </View>
      )}

      {/* Key Drivers */}
      {signal.keyDrivers?.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>KEY DRIVERS</Text>
          {signal.keyDrivers.map((d, i) => (
            <View key={i} style={s.driverRow}>
              <Text style={[s.driverDot, { color: colors.gold }]}>›</Text>
              <Text style={s.driverText}>{d}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Risk Factors */}
      {signal.riskFactors?.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>RISK FACTORS</Text>
          <View style={s.risksBox}>
            {signal.riskFactors.map((r, i) => (
              <View key={i} style={s.riskRow}>
                <Text style={s.riskIcon}>⚠</Text>
                <Text style={s.riskText}>{r}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <Text style={s.disclaimer}>{signal.disclaimer}</Text>
    </ScrollView>
  );
}

// ─── Tag Score Row ─────────────────────────────────────────────────────────────
function TagScoreRow({ ts }: { ts: TagScore }) {
  const anim = useRef(new Animated.Value(0)).current;
  const absScore = Math.abs(ts.score);
  const maxScore = 9; // max possible (3 articles * 3 score each)
  const fillPct = Math.min(1, absScore / maxScore);
  const color = ts.direction === 'Bullish' ? colors.bull : ts.direction === 'Bearish' ? colors.bear : colors.textMuted;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: fillPct,
      duration: 700,
      useNativeDriver: false,
    }).start();
  }, [fillPct]);

  const barWidth = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={ts2.container}>
      <View style={ts2.header}>
        <Text style={ts2.tag}>{ts.tag}</Text>
        <View style={ts2.right}>
          <Text style={[ts2.direction, { color }]}>{ts.direction}</Text>
          <Text style={[ts2.score, { color }]}>{ts.score > 0 ? '+' : ''}{ts.score}</Text>
          <Text style={ts2.count}>{ts.count} articles</Text>
        </View>
      </View>
      <View style={ts2.track}>
        <Animated.View style={[ts2.fill, { width: barWidth, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const ts2 = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  tag: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  direction: {
    fontSize: 11,
    fontWeight: '700',
  },
  score: {
    fontSize: 13,
    fontWeight: '800',
  },
  count: {
    fontSize: 10,
    color: colors.textMuted,
  },
  track: {
    height: 4,
    backgroundColor: colors.surface,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
});

// ─── Probability Bar ───────────────────────────────────────────────────────────
function ProbBar({ label, value, color }: { label: string; value: number; color: string }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const barWidth = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={pb.row}>
      <Text style={[pb.label, { color }]}>{label}</Text>
      <View style={pb.track}>
        <Animated.View style={[pb.fill, { width: barWidth, backgroundColor: color }]} />
      </View>
      <Text style={[pb.value, { color }]}>{value}%</Text>
    </View>
  );
}

const pb = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  label: { fontSize: 11, fontWeight: '800', width: 38, letterSpacing: 0.5 },
  track: { flex: 1, height: 8, backgroundColor: colors.surface, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  value: { fontSize: 13, fontWeight: '800', width: 36, textAlign: 'right' },
});

// ─── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  emptyText: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  errorBox: {
    backgroundColor: colors.bearDim,
    borderWidth: 1,
    borderColor: colors.bear + '55',
    borderRadius: 10,
    padding: 14,
    margin: 4,
  },
  errorText: { color: colors.bear, fontSize: 13, lineHeight: 18 },

  signalSection: { alignItems: 'center', marginBottom: 20 },

  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.textMuted,
    marginBottom: 10,
  },

  contextCard: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  contextText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },

  biasRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  biasReasonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
    paddingLeft: 4,
  },
  biasReasonTf: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    width: 22,
    marginTop: 2,
  },
  biasReasonText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },

  probCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },

  conditionalCard: {
    backgroundColor: colors.neutralDim,
    borderWidth: 1,
    borderColor: colors.neutral + '55',
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
  },
  conditionalLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.neutral,
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  conditionalText: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
    lineHeight: 18,
  },

  levelsRow: { flexDirection: 'row', gap: 10 },
  levelBox: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  levelLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 6,
  },
  levelValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },

  driverRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 7 },
  driverDot: { fontSize: 16, marginRight: 8, lineHeight: 20, flexShrink: 0 },
  driverText: { fontSize: 13, color: colors.textPrimary, lineHeight: 20, flex: 1 },

  risksBox: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.bear + '44',
  },
  riskRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  riskIcon: { fontSize: 12, color: colors.bear, marginRight: 8, marginTop: 1 },
  riskText: { fontSize: 12, color: colors.textSecondary, lineHeight: 18, flex: 1 },

  disclaimer: {
    fontSize: 10,
    color: colors.textMuted,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
    fontStyle: 'italic',
  },
});
