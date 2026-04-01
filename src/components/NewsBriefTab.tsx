import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator,
} from 'react-native';
import { GoldNewsArticle } from '../types';
import { colors } from '../theme/colors';
import { ImpactBadge } from './SignalBadge';

interface NewsBriefTabProps {
  articles: GoldNewsArticle[];
  loading: boolean;
  error: string | null;
}

const TAG_COLORS: Record<string, string> = {
  'Fed/FOMC':             '#9B59B6',
  'USD Strength':         '#3498DB',
  'Real Yields':          '#E67E22',
  'Geopolitics':          '#E74C3C',
  'Central Bank Buying':  '#27AE60',
  'Inflation':            '#F39C12',
  'Recession Risk':       '#95A5A6',
  'ETF Flows':            '#1ABC9C',
};

function formatDate(str: string) {
  try {
    return new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return str;
  }
}

export function NewsBriefTab({ articles, loading, error }: NewsBriefTabProps) {
  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={colors.gold} />
        <Text style={s.loadingText}>Fetching & classifying gold news...</Text>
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

  if (!articles.length) {
    return (
      <View style={s.center}>
        <Text style={s.emptyIcon}>📰</Text>
        <Text style={s.emptyText}>No articles loaded yet.</Text>
      </View>
    );
  }

  // Separate by impact direction
  const bullish = articles.filter((a) => a.impactScore > 0).sort((a, b) => b.impactScore - a.impactScore);
  const bearish = articles.filter((a) => a.impactScore < 0).sort((a, b) => a.impactScore - b.impactScore);
  const neutral = articles.filter((a) => a.impactScore === 0);

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Legend */}
      <View style={s.legend}>
        <Text style={s.legendTitle}>IMPACT SCORE: </Text>
        <Text style={[s.legendItem, { color: colors.bull }]}>+3 Strongly Bullish</Text>
        <Text style={s.legendSep}>·</Text>
        <Text style={[s.legendItem, { color: colors.bear }]}>-3 Strongly Bearish</Text>
      </View>

      {bullish.length > 0 && (
        <NewsSection title="BULLISH FOR GOLD" articles={bullish} accentColor={colors.bull} />
      )}
      {bearish.length > 0 && (
        <NewsSection title="BEARISH FOR GOLD" articles={bearish} accentColor={colors.bear} />
      )}
      {neutral.length > 0 && (
        <NewsSection title="NEUTRAL" articles={neutral} accentColor={colors.textMuted} />
      )}
    </ScrollView>
  );
}

function NewsSection({
  title,
  articles,
  accentColor,
}: {
  title: string;
  articles: GoldNewsArticle[];
  accentColor: string;
}) {
  return (
    <View style={s.section}>
      <Text style={[s.sectionLabel, { color: accentColor }]}>{title}</Text>
      {articles.map((article, i) => (
        <ArticleCard key={i} article={article} />
      ))}
    </View>
  );
}

function ArticleCard({ article }: { article: GoldNewsArticle }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity
      style={s.card}
      activeOpacity={0.85}
      onPress={() => setExpanded((v) => !v)}
    >
      {/* Header row */}
      <View style={s.cardHeader}>
        <Text style={s.cardTitle} numberOfLines={expanded ? undefined : 2}>
          {article.title}
        </Text>
        <ImpactBadge score={article.impactScore} />
      </View>

      {/* Tags */}
      {article.tags.length > 0 && (
        <View style={s.tagRow}>
          {article.tags.map((tag, i) => (
            <View
              key={i}
              style={[s.tag, { borderColor: (TAG_COLORS[tag] ?? colors.accent) + '88', backgroundColor: (TAG_COLORS[tag] ?? colors.accent) + '18' }]}
            >
              <Text style={[s.tagText, { color: TAG_COLORS[tag] ?? colors.accent }]}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Impact reason (expanded) */}
      {expanded && article.impactReason ? (
        <View style={s.reasonBox}>
          <Text style={s.reasonLabel}>GOLD IMPACT</Text>
          <Text style={s.reasonText}>{article.impactReason}</Text>
        </View>
      ) : null}

      {/* Footer */}
      <View style={s.cardFooter}>
        <Text style={s.sourceText}>{article.source}</Text>
        <Text style={s.dateText}>{formatDate(article.publishedAt)}</Text>
        {article.url ? (
          <TouchableOpacity onPress={() => Linking.openURL(article.url)}>
            <Text style={s.openLink}>→</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </TouchableOpacity>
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
    textAlign: 'center',
  },
  emptyIcon: { fontSize: 40 },
  emptyText: { fontSize: 14, color: colors.textSecondary },
  errorBox: {
    backgroundColor: colors.bearDim,
    borderWidth: 1,
    borderColor: colors.bear + '55',
    borderRadius: 10,
    padding: 14,
    margin: 4,
  },
  errorText: { color: colors.bear, fontSize: 13, lineHeight: 18 },

  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 14,
  },
  legendTitle: { fontSize: 10, color: colors.textMuted, fontWeight: '700', letterSpacing: 0.5 },
  legendItem: { fontSize: 10, fontWeight: '600' },
  legendSep: { fontSize: 10, color: colors.textMuted },

  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 10,
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
    lineHeight: 18,
  },

  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  reasonBox: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderLeftWidth: 2,
    borderLeftColor: colors.gold,
  },
  reasonLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 3,
  },
  reasonText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sourceText: { fontSize: 10, color: colors.accent, fontWeight: '600', flex: 1 },
  dateText: { fontSize: 10, color: colors.textMuted },
  openLink: { fontSize: 16, color: colors.gold },
});
