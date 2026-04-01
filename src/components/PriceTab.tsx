import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { GoldPrice } from '../types';
import { colors } from '../theme/colors';
import { GoldPriceCard } from './GoldPriceCard';

interface PriceTabProps {
  price: GoldPrice | null;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

export function PriceTab({ price, loading, error, lastUpdated }: PriceTabProps) {
  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={colors.gold} />
        <Text style={s.loadingText}>Fetching live gold price...</Text>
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

  if (!price) {
    return (
      <View style={s.center}>
        <Text style={s.emptyIcon}>🏅</Text>
        <Text style={s.emptyText}>Pull up live price data</Text>
      </View>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <GoldPriceCard price={price} />

      {/* Market context note */}
      <View style={s.contextBox}>
        <Text style={s.contextLabel}>GOLD MARKET CONTEXT</Text>
        <View style={s.contextRow}>
          <Text style={s.contextDot}>›</Text>
          <Text style={s.contextText}>
            Gold (XAU/USD) is priced in troy ounces. 1 troy oz ≈ 31.1g.
          </Text>
        </View>
        <View style={s.contextRow}>
          <Text style={s.contextDot}>›</Text>
          <Text style={s.contextText}>
            Key drivers: Fed policy, USD strength, real yields, geopolitics, and central bank demand.
          </Text>
        </View>
        <View style={s.contextRow}>
          <Text style={s.contextDot}>›</Text>
          <Text style={s.contextText}>
            Gold typically moves inverse to the US Dollar Index (DXY) and real Treasury yields.
          </Text>
        </View>
      </View>

      {lastUpdated && (
        <Text style={s.timestamp}>Updated {lastUpdated}</Text>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 60,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  errorBox: {
    backgroundColor: colors.bearDim,
    borderWidth: 1,
    borderColor: colors.bear + '55',
    borderRadius: 10,
    padding: 14,
    margin: 4,
  },
  errorText: {
    color: colors.bear,
    fontSize: 13,
    lineHeight: 18,
  },
  contextBox: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  contextLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 7,
  },
  contextDot: {
    fontSize: 14,
    color: colors.gold,
    marginRight: 8,
    lineHeight: 19,
  },
  contextText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    flex: 1,
  },
  timestamp: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 20,
    fontStyle: 'italic',
  },
});
