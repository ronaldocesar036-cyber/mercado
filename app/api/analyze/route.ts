import { NextResponse } from 'next/server';
import { z } from 'zod';
import { collectOffers } from '@/lib/mockMarket';
import { computeComparison, computeStats } from '@/lib/pricing';
import { buildExecutiveSummary, generateRecommendation } from '@/lib/recommendation';
import { saveAnalysis } from '@/lib/storage';
import { AnalysisConfig, AnalysisResult } from '@/lib/types';

const schema = z.object({
  items: z.array(z.object({ factoryCode: z.string().min(1), grossPrice: z.number().positive() })),
  config: z.object({
    stateBase: z.string(),
    regionBase: z.string(),
    includeUnknownLocalityInNational: z.boolean(),
    outlierLowMultiplier: z.number(),
    outlierHighMultiplier: z.number(),
    thresholdUpPercent: z.number(),
    thresholdDownPercent: z.number(),
    minReliableOffers: z.number(),
    insideBandPercent: z.number(),
    includedSources: z.array(z.string())
  })
});

export async function POST(req: Request) {
  const payload = schema.safeParse(await req.json());
  if (!payload.success) {
    return NextResponse.json({ error: 'Payload inválido', details: payload.error.flatten() }, { status: 400 });
  }

  const { items, config } = payload.data;
  const cfg = config as AnalysisConfig;
  const results = await Promise.all(
    items.map(async (item) => {
      const offers = await collectOffers(item.factoryCode, cfg.includedSources);
      const stats = computeStats(offers, cfg);
      const comparison = computeComparison(item.grossPrice, stats, cfg);
      const recommendation = generateRecommendation(item.grossPrice, stats, comparison, cfg);

      return {
        input: item,
        product: {
          factoryCode: item.factoryCode,
          description: `Produto ${item.factoryCode}`,
          brand: 'Marca Referência',
          category: 'Revestimentos',
          unit: 'UN'
        },
        stats,
        comparison,
        recommendation,
        offers
      };
    })
  );

  const actions = results.reduce<Record<string, number>>((acc, r) => {
    acc[r.recommendation.action] = (acc[r.recommendation.action] ?? 0) + 1;
    return acc;
  }, {});

  const analysis: AnalysisResult = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    config: cfg,
    items: results,
    executiveSummary: buildExecutiveSummary(results.length, actions)
  };

  saveAnalysis(analysis);
  return NextResponse.json(analysis);
}
