import React from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import WebView from 'react-native-webview';
import { ScalpCandle, ScalpStrategy, ScalpIndicators } from '../types';
import { colors } from '../theme/colors';

interface ScalpChartProps {
  candles: ScalpCandle[];
  indicators: ScalpIndicators;
  bestStrategy?: ScalpStrategy;
}

function buildChartHtml(
  candles: ScalpCandle[],
  indicators: ScalpIndicators,
  bestStrategy?: ScalpStrategy,
): string {
  const candleJSON = JSON.stringify(candles);
  const hasSignal = bestStrategy && bestStrategy.signal !== 'WAIT';
  const entryPrice  = hasSignal ? bestStrategy!.entryPrice  : null;
  const stopLoss    = hasSignal ? bestStrategy!.stopLoss    : null;
  const takeProfit  = hasSignal ? bestStrategy!.takeProfit  : null;
  const isBuy       = hasSignal ? bestStrategy!.signal === 'BUY' : false;
  const signalLabel = hasSignal ? `${bestStrategy!.signal} ${bestStrategy!.certainty}%` : '';

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0A0E1A; overflow: hidden; }
  #chart { width: 100vw; height: 100vh; }
  .legend {
    position: absolute; top: 8px; left: 8px; z-index: 10;
    display: flex; gap: 10px; flex-wrap: wrap;
  }
  .legend-item {
    display: flex; align-items: center; gap: 4px;
    font-family: monospace; font-size: 10px; color: #8895A7;
  }
  .legend-dot { width: 10px; height: 2px; border-radius: 1px; }
</style>
</head>
<body>
<div id="chart"></div>
<div class="legend">
  <div class="legend-item">
    <div class="legend-dot" style="background:#D4AF37;border-top:1px dashed #D4AF37;"></div>
    <span style="color:#D4AF37">VWAP</span>
  </div>
  <div class="legend-item">
    <div class="legend-dot" style="background:#4F8EF7"></div>
    <span style="color:#4F8EF788">EMA12</span>
  </div>
  <div class="legend-item">
    <div class="legend-dot" style="background:#9B59B6"></div>
    <span style="color:#9B59B688">EMA26</span>
  </div>
  ${hasSignal ? `
  <div class="legend-item">
    <div class="legend-dot" style="background:#4F8EF7"></div>
    <span style="color:#4F8EF7">ENTRY</span>
  </div>
  <div class="legend-item">
    <div class="legend-dot" style="background:#EF5350"></div>
    <span style="color:#EF5350">SL</span>
  </div>
  <div class="legend-item">
    <div class="legend-dot" style="background:#26A17B"></div>
    <span style="color:#26A17B">TP</span>
  </div>` : ''}
</div>
<script src="https://unpkg.com/lightweight-charts@4.2.0/dist/lightweight-charts.standalone.production.js"></script>
<script>
(function() {
  try {
    var candleData = ${candleJSON};
    if (!candleData || candleData.length === 0) return;

    var chart = LightweightCharts.createChart(document.getElementById('chart'), {
      width:  window.innerWidth,
      height: window.innerHeight,
      layout: {
        background: { type: 'solid', color: '#0A0E1A' },
        textColor: '#8895A7',
        fontSize: 10,
      },
      grid: {
        vertLines: { color: '#1C233355' },
        horzLines: { color: '#1C233355' },
      },
      crosshair: { mode: LightweightCharts.CrosshairMode.Normal },
      rightPriceScale: {
        borderColor: '#1C2333',
        scaleMargins: { top: 0.08, bottom: 0.08 },
      },
      timeScale: {
        borderColor: '#1C2333',
        timeVisible: true,
        secondsVisible: false,
        fixLeftEdge: false,
        fixRightEdge: false,
      },
      handleScroll: true,
      handleScale: true,
    });

    // ── Candlestick series ──────────────────────────────────────────────
    var candleSeries = chart.addCandlestickSeries({
      upColor:        '#26A17B',
      downColor:      '#EF5350',
      borderUpColor:  '#26A17B',
      borderDownColor:'#EF5350',
      wickUpColor:    '#26A17B',
      wickDownColor:  '#EF5350',
    });
    candleSeries.setData(candleData);

    // ── Calculate rolling EMA in JS ─────────────────────────────────────
    function calcEMA(data, period) {
      var k = 2 / (period + 1);
      var result = [];
      if (data.length < period) return result;
      var sum = 0;
      for (var i = 0; i < period; i++) sum += data[i].close;
      var ema = sum / period;
      result.push({ time: data[period - 1].time, value: parseFloat(ema.toFixed(2)) });
      for (var j = period; j < data.length; j++) {
        ema = data[j].close * k + ema * (1 - k);
        result.push({ time: data[j].time, value: parseFloat(ema.toFixed(2)) });
      }
      return result;
    }

    // ── Calculate running VWAP ──────────────────────────────────────────
    var vwapData = [];
    var tpSum = 0;
    for (var i = 0; i < candleData.length; i++) {
      tpSum += (candleData[i].high + candleData[i].low + candleData[i].close) / 3;
      vwapData.push({ time: candleData[i].time, value: parseFloat((tpSum / (i + 1)).toFixed(2)) });
    }

    // ── EMA12 ───────────────────────────────────────────────────────────
    var ema12Series = chart.addLineSeries({
      color: '#4F8EF766',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    ema12Series.setData(calcEMA(candleData, 12));

    // ── EMA26 ───────────────────────────────────────────────────────────
    var ema26Series = chart.addLineSeries({
      color: '#9B59B666',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    ema26Series.setData(calcEMA(candleData, 26));

    // ── VWAP ────────────────────────────────────────────────────────────
    var vwapSeries = chart.addLineSeries({
      color: '#D4AF37',
      lineWidth: 1,
      lineStyle: LightweightCharts.LineStyle.Dashed,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'VWAP',
      crosshairMarkerVisible: false,
    });
    vwapSeries.setData(vwapData);

    ${hasSignal ? `
    // ── Entry line ──────────────────────────────────────────────────────
    var entrySeries = chart.addLineSeries({
      color: '#4F8EF7',
      lineWidth: 1,
      lineStyle: LightweightCharts.LineStyle.Solid,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'Entry',
      crosshairMarkerVisible: false,
    });
    entrySeries.setData(candleData.map(function(c) { return { time: c.time, value: ${entryPrice} }; }));

    // ── Stop Loss line ──────────────────────────────────────────────────
    var slSeries = chart.addLineSeries({
      color: '#EF5350',
      lineWidth: 1,
      lineStyle: LightweightCharts.LineStyle.Dotted,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'SL',
      crosshairMarkerVisible: false,
    });
    slSeries.setData(candleData.map(function(c) { return { time: c.time, value: ${stopLoss} }; }));

    // ── Take Profit line ────────────────────────────────────────────────
    var tpSeries = chart.addLineSeries({
      color: '#26A17B',
      lineWidth: 1,
      lineStyle: LightweightCharts.LineStyle.Dotted,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'TP',
      crosshairMarkerVisible: false,
    });
    tpSeries.setData(candleData.map(function(c) { return { time: c.time, value: ${takeProfit} }; }));

    // ── Signal marker on last candle ────────────────────────────────────
    candleSeries.setMarkers([{
      time:     candleData[candleData.length - 1].time,
      position: ${isBuy} ? 'belowBar' : 'aboveBar',
      color:    ${isBuy} ? '#26A17B' : '#EF5350',
      shape:    ${isBuy} ? 'arrowUp' : 'arrowDown',
      text:     '${signalLabel}',
      size:     2,
    }]);
    ` : ''}

    chart.timeScale().fitContent();

    window.addEventListener('resize', function() {
      chart.applyOptions({ width: window.innerWidth, height: window.innerHeight });
    });

  } catch (e) {
    document.getElementById('chart').innerHTML =
      '<div style="color:#EF5350;padding:16px;font-family:monospace;font-size:11px;">Chart error: ' + e.message + '</div>';
  }
})();
</script>
</body>
</html>`;
}

export function ScalpChart({ candles, indicators, bestStrategy }: ScalpChartProps) {
  if (!candles || candles.length < 10) return null;

  const html = buildChartHtml(candles, indicators, bestStrategy);

  return (
    <View style={s.wrapper}>
      <View style={s.labelRow}>
        <Text style={s.label}>XAU/USD · 5M</Text>
        <Text style={s.sublabel}>{candles.length} candles</Text>
      </View>
      <View style={s.chartBox}>
        <WebView
          source={{ html }}
          style={s.webview}
          scrollEnabled={false}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          renderLoading={() => (
            <View style={s.loading}>
              <ActivityIndicator color={colors.gold} size="small" />
            </View>
          )}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 1,
  },
  sublabel: {
    fontSize: 9,
    color: colors.textMuted,
  },
  chartBox: {
    height: 260,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  webview: {
    flex: 1,
    backgroundColor: '#0A0E1A',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A0E1A',
  },
});
