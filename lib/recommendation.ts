import { AnalysisConfig, Comparison, PriceStats, Recommendation } from './types';

export const internalPrompt = `
Você é um assistente de pricing B2B de material de construção.
Objetivo: recomendar ação objetiva (aumentar/manter/reduzir/revisar_manualmente), faixa sugerida e justificativa em pt-BR.
Considere: preço imputado, médias regional/estadual/nacional, liquidez (número de ofertas), dispersão, qualidade dos matches.
Se baixa cobertura, reduza confiança e aponte risco.
`;

export function generateRecommendation(
  inputPrice: number,
  stats: PriceStats,
  comparison: Comparison,
  config: AnalysisConfig
): Recommendation {
  const reference = stats.avgRegion ?? stats.avgState ?? stats.avgNational;
  if (!reference || stats.validOffers === 0) {
    return {
      action: 'revisar_manualmente',
      suggestedMin: null,
      suggestedMax: null,
      confidence: 'baixo',
      reason: 'Não há ofertas confiáveis suficientes para referência de mercado.',
      riskNote: 'Baixa visibilidade online para o item.'
    };
  }

  const reliableCoverage = stats.validOffers >= config.minReliableOffers;
  const highDispersion = (stats.stdDev ?? 0) / reference > 0.25;
  const confidence: Recommendation['confidence'] = !reliableCoverage || highDispersion ? 'baixo' : 'alto';

  if ((comparison.diffRegionPct ?? 0) <= -config.thresholdUpPercent && reliableCoverage) {
    return {
      action: 'aumentar',
      suggestedMin: Number((reference * 0.97).toFixed(2)),
      suggestedMax: Number((reference * 1.03).toFixed(2)),
      confidence,
      reason: 'Preço muito abaixo da média regional com boa liquidez. Há espaço para ganho de margem.',
      riskNote: highDispersion ? 'Dispersão elevada: aplicar aumento gradual.' : undefined
    };
  }

  if ((comparison.diffRegionPct ?? 0) >= config.thresholdDownPercent && reliableCoverage) {
    return {
      action: 'reduzir',
      suggestedMin: Number((reference * 0.95).toFixed(2)),
      suggestedMax: Number((reference * 1.01).toFixed(2)),
      confidence,
      reason: 'Preço acima da média regional/estadual com cobertura adequada. Redução tende a melhorar competitividade.',
      riskNote: highDispersion ? 'Mercado volátil: revisar mix e canais antes de reduzir agressivamente.' : undefined
    };
  }

  return {
    action: 'manter',
    suggestedMin: Number((reference * 0.98).toFixed(2)),
    suggestedMax: Number((reference * 1.02).toFixed(2)),
    confidence: reliableCoverage ? 'medio' : 'baixo',
    reason: 'Preço dentro da faixa competitiva para o mercado observado.',
    riskNote: !reliableCoverage ? 'Poucas ofertas válidas para conclusão robusta.' : undefined
  };
}

export function buildExecutiveSummary(
  total: number,
  actions: Record<string, number>
): string {
  return `Carteira analisada: ${total} itens. Oportunidades de aumento de margem: ${actions.aumentar ?? 0}. ` +
    `Riscos de competitividade (reduzir): ${actions.reduzir ?? 0}. Itens para revisão manual: ${actions.revisar_manualmente ?? 0}.`;
}
