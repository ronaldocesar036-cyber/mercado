'use client';

import { ChangeEvent, useMemo, useState } from 'react';
import { AnalysisResult, InputItem } from '@/lib/types';

const defaultConfig = {
  stateBase: 'MG',
  regionBase: 'Sudeste',
  includeUnknownLocalityInNational: true,
  outlierLowMultiplier: 0.6,
  outlierHighMultiplier: 1.5,
  thresholdUpPercent: 12,
  thresholdDownPercent: 12,
  minReliableOffers: 3,
  insideBandPercent: 5,
  includedSources: ['ABC da Construção', 'Mundial Acabamentos', 'Vilarejo', 'Marketplace X']
};

const money = (v: number | null | undefined) =>
  v == null ? '-' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

export default function Home() {
  const [items, setItems] = useState<InputItem[]>([]);
  const [factoryCode, setFactoryCode] = useState('');
  const [grossPrice, setGrossPrice] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState(defaultConfig);

  const actionCounts = useMemo(() => {
    if (!analysis) return {};
    return analysis.items.reduce<Record<string, number>>((acc, item) => {
      acc[item.recommendation.action] = (acc[item.recommendation.action] ?? 0) + 1;
      return acc;
    }, {});
  }, [analysis]);

  function addItem() {
    const normalized = Number(grossPrice.replace(',', '.'));
    if (!factoryCode || Number.isNaN(normalized) || normalized <= 0) return;
    const dedup = items.filter((i) => i.factoryCode !== factoryCode);
    setItems([...dedup, { factoryCode, grossPrice: normalized }]);
    setFactoryCode('');
    setGrossPrice('');
  }

  async function uploadSheet(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/import', { method: 'POST', body: form });
    const data = await res.json();
    setItems(data.items ?? []);
    setWarnings(data.warnings ?? []);
  }

  async function runAnalysis() {
    setLoading(true);
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, config })
    });
    const data = await res.json();
    setAnalysis(data);
    setLoading(false);
  }

  return (
    <main className="mx-auto max-w-7xl p-6 space-y-6">
      <header className="card flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Viveza Pricing Intelligence</h1>
          <p className="text-sm text-slate-600">Comparação nacional, estadual e regional com recomendação de preço.</p>
        </div>
        <a className="btn-secondary" href="/login">Trocar usuário</a>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="card md:col-span-2 space-y-3">
          <h2 className="text-lg font-semibold">Entrada de produtos</h2>
          <div className="grid gap-2 md:grid-cols-3">
            <input className="input" placeholder="Código de fábrica" value={factoryCode} onChange={(e) => setFactoryCode(e.target.value)} />
            <input className="input" placeholder="Preço bruto" value={grossPrice} onChange={(e) => setGrossPrice(e.target.value)} />
            <button className="btn-primary" onClick={addItem}>Adicionar item</button>
          </div>
          <input type="file" accept=".xls,.xlsx" onChange={uploadSheet} />
          {warnings.length > 0 && (
            <ul className="rounded bg-amber-50 p-3 text-sm text-amber-800">
              {warnings.map((w) => <li key={w}>• {w}</li>)}
            </ul>
          )}
          <div className="max-h-60 overflow-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left"><th>Código</th><th>Preço bruto</th><th></th></tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.factoryCode} className="border-t">
                    <td>{item.factoryCode}</td><td>{money(item.grossPrice)}</td>
                    <td><button className="text-red-600" onClick={() => setItems(items.filter((x) => x.factoryCode !== item.factoryCode))}>Excluir</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card space-y-2">
          <h2 className="text-lg font-semibold">Parâmetros (Admin)</h2>
          <input className="input" value={config.stateBase} onChange={(e) => setConfig({ ...config, stateBase: e.target.value })} placeholder="Estado-base" />
          <input className="input" value={config.regionBase} onChange={(e) => setConfig({ ...config, regionBase: e.target.value })} placeholder="Região-base" />
          <input className="input" type="number" value={config.thresholdUpPercent} onChange={(e) => setConfig({ ...config, thresholdUpPercent: Number(e.target.value) })} placeholder="Threshold aumento %" />
          <input className="input" type="number" value={config.thresholdDownPercent} onChange={(e) => setConfig({ ...config, thresholdDownPercent: Number(e.target.value) })} placeholder="Threshold redução %" />
          <button className="btn-primary w-full" onClick={runAnalysis} disabled={loading || items.length === 0}>{loading ? 'Processando...' : 'Rodar análise'}</button>
        </div>
      </section>

      {analysis && (
        <>
          <section className="card">
            <h2 className="text-lg font-semibold">Resumo executivo</h2>
            <p className="text-sm text-slate-700 mt-1">{analysis.executiveSummary}</p>
            <div className="mt-3 flex gap-3 text-sm">
              {Object.entries(actionCounts).map(([k, v]) => <span key={k} className="rounded bg-slate-100 px-3 py-1">{k}: {v}</span>)}
            </div>
            <div className="mt-4 flex gap-2">
              <a className="btn-secondary" href={`/api/export/xlsx?id=${analysis.id}`}>Exportar Excel</a>
              <a className="btn-secondary" href={`/api/export/pdf?id=${analysis.id}`}>Exportar PDF</a>
            </div>
          </section>

          <section className="card overflow-auto">
            <h2 className="text-lg font-semibold mb-3">Tabela analítica</h2>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left">
                  <th>Código</th><th>Preço Input</th><th>Média Nac.</th><th>Média Est.</th><th>Média Reg.</th><th>Δ Reg.</th><th>Status</th><th>Recomendação</th>
                </tr>
              </thead>
              <tbody>
                {analysis.items.map((item) => (
                  <tr key={item.input.factoryCode} className="border-t align-top">
                    <td>{item.input.factoryCode}</td>
                    <td>{money(item.input.grossPrice)}</td>
                    <td>{money(item.stats.avgNational)}</td>
                    <td>{money(item.stats.avgState)}</td>
                    <td>{money(item.stats.avgRegion)}</td>
                    <td>{item.comparison.diffRegionPct?.toFixed(1) ?? '-'}%</td>
                    <td>{item.comparison.status}</td>
                    <td>
                      <div className="font-semibold">{item.recommendation.action}</div>
                      <div>{money(item.recommendation.suggestedMin)} - {money(item.recommendation.suggestedMax)}</div>
                      <div className="text-slate-500">{item.recommendation.reason}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </main>
  );
}
