export type UserRole = 'admin' | 'analista';

export interface InputItem {
  factoryCode: string;
  grossPrice: number;
}

export interface ProductInfo {
  factoryCode: string;
  brand?: string;
  description?: string;
  category?: string;
  unit?: string;
  imageUrl?: string;
}

export interface MarketOffer {
  factoryCode: string;
  source: string;
  url: string;
  title: string;
  price: number;
  state?: string;
  region?: string;
  localityConfidence: 'alta' | 'media' | 'baixa' | 'sem_localidade';
  capturedAt: string;
  matchQuality: 'alta' | 'media' | 'baixa';
}

export interface AnalysisConfig {
  stateBase: string;
  regionBase: string;
  includeUnknownLocalityInNational: boolean;
  outlierLowMultiplier: number;
  outlierHighMultiplier: number;
  thresholdUpPercent: number;
  thresholdDownPercent: number;
  minReliableOffers: number;
  insideBandPercent: number;
  includedSources: string[];
}

export interface PriceStats {
  avgNational: number | null;
  avgState: number | null;
  avgRegion: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  median: number | null;
  stdDev: number | null;
  validOffers: number;
  lastCollectedAt: string | null;
}

export interface Comparison {
  diffNational: number | null;
  diffNationalPct: number | null;
  diffState: number | null;
  diffStatePct: number | null;
  diffRegion: number | null;
  diffRegionPct: number | null;
  status: 'muito_abaixo' | 'abaixo' | 'na_faixa' | 'acima' | 'muito_acima' | 'sem_referencia';
}

export interface Recommendation {
  action: 'aumentar' | 'manter' | 'reduzir' | 'revisar_manualmente';
  suggestedMin: number | null;
  suggestedMax: number | null;
  confidence: 'alto' | 'medio' | 'baixo';
  reason: string;
  riskNote?: string;
}

export interface AnalysisItemResult {
  input: InputItem;
  product: ProductInfo;
  stats: PriceStats;
  comparison: Comparison;
  recommendation: Recommendation;
  offers: MarketOffer[];
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  config: AnalysisConfig;
  items: AnalysisItemResult[];
  executiveSummary: string;
}
