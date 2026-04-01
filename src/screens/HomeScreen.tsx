import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoldPrice, GoldNewsArticle, GoldSignalResponse } from '../types';
import { fetchGoldPrice, fetchGoldNews, fetchGoldSignal } from '../api/goldMateApi';
import { colors } from '../theme/colors';
import { PriceTab } from '../components/PriceTab';
import { NewsBriefTab } from '../components/NewsBriefTab';
import { AISignalTab } from '../components/AISignalTab';

const TABS = ['PRICE', 'NEWS BRIEF', 'AI SIGNAL'];

export function HomeScreen() {
  const [selectedTab, setSelectedTab] = useState(0);

  // Price state
  const [price, setPrice] = useState<GoldPrice | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // News state
  const [articles, setArticles] = useState<GoldNewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);

  // Signal state
  const [signalData, setSignalData] = useState<GoldSignalResponse | null>(null);
  const [signalLoading, setSignalLoading] = useState(false);
  const [signalError, setSignalError] = useState<string | null>(null);

  // ─── Load Price ──────────────────────────────────────────────────────────────
  const loadPrice = useCallback(async () => {
    setPriceLoading(true);
    setPriceError(null);
    try {
      const data = await fetchGoldPrice();
      setPrice(data);
      setLastUpdated(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || 'Failed to fetch price.';
      setPriceError(msg);
    } finally {
      setPriceLoading(false);
    }
  }, []);

  // ─── Load News ───────────────────────────────────────────────────────────────
  const loadNews = useCallback(async () => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const data = await fetchGoldNews();
      setArticles(data.articles ?? []);
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || 'Failed to fetch news.';
      setNewsError(msg);
    } finally {
      setNewsLoading(false);
    }
  }, []);

  // ─── Load AI Signal ───────────────────────────────────────────────────────────
  const loadSignal = useCallback(async () => {
    setSignalLoading(true);
    setSignalError(null);
    try {
      const data = await fetchGoldSignal();
      setSignalData(data);
      // Also update price from signal response
      if (data.price) {
        setPrice(data.price);
        setLastUpdated(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
      }
      // Also update articles from signal response
      if (data.articles?.length) {
        setArticles(data.articles);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || 'Failed to generate signal.';
      setSignalError(msg);
    } finally {
      setSignalLoading(false);
    }
  }, []);

  // ─── Refresh handler per tab ──────────────────────────────────────────────────
  const handleRefresh = useCallback(() => {
    if (selectedTab === 0) loadPrice();
    else if (selectedTab === 1) loadNews();
    else loadSignal();
  }, [selectedTab, loadPrice, loadNews, loadSignal]);

  // ─── Refresh all ──────────────────────────────────────────────────────────────
  const handleRefreshAll = useCallback(async () => {
    await Promise.all([loadPrice(), loadNews()]);
  }, [loadPrice, loadNews]);

  const isAnyLoading = priceLoading || newsLoading || signalLoading;

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* ─── Header ────────────────────────────────────────────────────────── */}
      <View style={s.header}>
        <View>
          <View style={s.logoRow}>
            <Text style={s.goldIcon}>⬡</Text>
            <Text style={s.logoText}>GOLD MATE</Text>
          </View>
          <Text style={s.tagline}>GOLD TRADING INTELLIGENCE</Text>
        </View>
        <View style={s.headerRight}>
          <TouchableOpacity
            style={[s.refreshBtn, isAnyLoading && s.refreshBtnDisabled]}
            onPress={handleRefresh}
            disabled={isAnyLoading}
          >
            <Text style={s.refreshText}>↻ REFRESH</Text>
          </TouchableOpacity>
          <View style={s.liveIndicator}>
            <View style={s.liveDot} />
            <Text style={s.liveText}>LIVE</Text>
          </View>
        </View>
      </View>

      {/* ─── Price snapshot strip (always visible) ─────────────────────────── */}
      {price && (
        <View style={s.priceStrip}>
          <Text style={s.stripLabel}>XAU/USD</Text>
          <Text style={s.stripPrice}>${price.price?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
          <Text style={[s.stripChange, { color: (price.changePct ?? 0) >= 0 ? colors.bull : colors.bear }]}>
            {(price.changePct ?? 0) >= 0 ? '+' : ''}{price.changePct?.toFixed(2)}%
          </Text>
        </View>
      )}

      {/* ─── Tab bar ───────────────────────────────────────────────────────── */}
      <View style={s.tabBar}>
        {TABS.map((tab, i) => (
          <TouchableOpacity
            key={i}
            style={[s.tabItem, selectedTab === i && s.tabItemActive]}
            onPress={() => setSelectedTab(i)}
          >
            <Text style={[s.tabText, selectedTab === i && s.tabTextActive]}>{tab}</Text>
            {selectedTab === i && <View style={s.tabUnderline} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* ─── Tab content ───────────────────────────────────────────────────── */}
      <View style={s.tabContent}>
        {selectedTab === 0 && (
          <PriceTab
            price={price}
            loading={priceLoading}
            error={priceError}
            lastUpdated={lastUpdated}
          />
        )}
        {selectedTab === 1 && (
          <NewsBriefTab
            articles={articles}
            loading={newsLoading}
            error={newsError}
          />
        )}
        {selectedTab === 2 && (
          <AISignalTab
            data={signalData}
            loading={signalLoading}
            error={signalError}
          />
        )}
      </View>

      {/* ─── Empty state prompt ─────────────────────────────────────────────── */}
      {!price && !priceLoading && !articles.length && !newsLoading && !signalData && !signalLoading && (
        <View style={s.startPrompt}>
          <TouchableOpacity style={s.startBtn} onPress={handleRefreshAll}>
            <Text style={s.startBtnText}>⬡  LOAD GOLD DATA</Text>
          </TouchableOpacity>
          <Text style={s.startHint}>Fetches live price + classified gold news</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  goldIcon: {
    fontSize: 18,
    color: colors.gold,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 3,
  },
  tagline: {
    fontSize: 8,
    color: colors.textMuted,
    letterSpacing: 2,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  refreshBtn: {
    backgroundColor: colors.goldDim,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  refreshBtnDisabled: {
    opacity: 0.4,
  },
  refreshText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 0.5,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.bull + '22',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.bull + '44',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.bull,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.bull,
    letterSpacing: 1,
  },

  // Price strip
  priceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  stripLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 1,
  },
  stripPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  stripChange: {
    fontSize: 12,
    fontWeight: '700',
  },

  // Tab bar
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    marginHorizontal: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  tabItemActive: {},
  tabText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.tabInactive,
  },
  tabTextActive: {
    color: colors.tabActive,
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    height: 2,
    width: '60%',
    backgroundColor: colors.tabActive,
    borderRadius: 1,
  },

  // Tab content
  tabContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  // Start prompt
  startPrompt: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 8,
  },
  startBtn: {
    backgroundColor: colors.gold,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  startBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#000',
    letterSpacing: 1,
  },
  startHint: {
    fontSize: 11,
    color: colors.textMuted,
  },
});
