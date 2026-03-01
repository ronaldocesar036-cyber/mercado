import { AnalysisConfig, Comparison, MarketOffer, PriceStats } from './types';

const mean = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

const std = (arr: number[]) => {
  if (!arr.length) return null;
  const m = mean(arr) as number;
  return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length);
};

const median = (arr: number[]) => {
  if (!arr.length) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
};

export function excludeOutliers(prices: number[], config: AnalysisConfig): number[] {
  if (prices.length < 4) return prices;
  const med = median(prices) as number;
  const low = med * config.outlierLowMultiplier;
  const high = med * config.outlierHighMultiplier;
  return prices.filter((p) => p >= low && p <= high);
}

export function computeStats(offers: MarketOffer[], config: AnalysisConfig): PriceStats {
  const filtered = offers.filter((o) => o.matchQuality !== 'baixa');
  const nationalPool = filtered.filter(
    (o) => o.localityConfidence !== 'sem_localidade' || config.includeUnknownLocalityInNational
  );

  const statePool = filtered.filter((o) => o.state === config.stateBase);
  const regionPool = filtered.filter((o) => o.region === config.regionBase);

  const nationalPrices = excludeOutliers(nationalPool.map((o) => o.price), config);
  const statePrices = excludeOutliers(statePool.map((o) => o.price), config);
  const regionPrices = excludeOutliers(regionPool.map((o) => o.price), config);

  const allPrices = excludeOutliers(filtered.map((o) => o.price), config);

  return {
    avgNational: mean(nationalPrices),
    avgState: mean(statePrices),
    avgRegion: mean(regionPrices),
    minPrice: allPrices.length ? Math.min(...allPrices) : null,
    maxPrice: allPrices.length ? Math.max(...allPrices) : null,
    median: median(allPrices),
    stdDev: std(allPrices),
    validOffers: allPrices.length,
    lastCollectedAt: filtered.length ? filtered.map((o) => o.capturedAt).sort().at(-1) ?? null : null
  };
}

function calcDiff(inputPrice: number, ref: number | null) {
  if (!ref) return { abs: null, pct: null };
  const abs = inputPrice - ref;
  return { abs, pct: (abs / ref) * 100 };
}

export function computeComparison(inputPrice: number, stats: PriceStats, config: AnalysisConfig): Comparison {
  const dn = calcDiff(inputPrice, stats.avgNational);
  const ds = calcDiff(inputPrice, stats.avgState);
  const dr = calcDiff(inputPrice, stats.avgRegion);

  let status: Comparison['status'] = 'sem_referencia';
  if (dr.pct !== null) {
    if (dr.pct <= -config.thresholdUpPercent) status = 'muito_abaixo';
    else if (dr.pct < -config.insideBandPercent) status = 'abaixo';
    else if (dr.pct <= config.insideBandPercent) status = 'na_faixa';
    else if (dr.pct < config.thresholdDownPercent) status = 'acima';
    else status = 'muito_acima';
  }

  return {
    diffNational: dn.abs,
    diffNationalPct: dn.pct,
    diffState: ds.abs,
    diffStatePct: ds.pct,
    diffRegion: dr.abs,
    diffRegionPct: dr.pct,
    status
  };
}
