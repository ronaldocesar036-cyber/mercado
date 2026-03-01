import { MarketOffer } from './types';

const sources = ['ABC da Construção', 'Mundial Acabamentos', 'Vilarejo', 'Marketplace X'];
const states = ['MG', 'SP', 'RJ'];
const regions = ['Sudeste', 'Interior MG', 'Capital SP'];

function seededNumber(seed: string) {
  return seed.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
}

export async function collectOffers(factoryCode: string, includedSources: string[]): Promise<MarketOffer[]> {
  const seed = seededNumber(factoryCode);
  const base = (seed % 250) + 50;
  const selected = sources.filter((s) => includedSources.includes(s));

  return selected.map((source, idx) => {
    const multiplier = 0.85 + ((seed + idx * 11) % 35) / 100;
    const state = states[(seed + idx) % states.length];
    const region = regions[(seed + idx) % regions.length];
    return {
      factoryCode,
      source,
      url: `https://exemplo.com/${source.toLowerCase().replaceAll(' ', '-')}/${factoryCode}`,
      title: `${source} - Produto ${factoryCode}`,
      price: Number((base * multiplier).toFixed(2)),
      state,
      region,
      localityConfidence: idx % 4 === 0 ? 'alta' : idx % 4 === 1 ? 'media' : 'baixa',
      capturedAt: new Date().toISOString(),
      matchQuality: idx % 3 === 0 ? 'alta' : 'media'
    } satisfies MarketOffer;
  });
}
