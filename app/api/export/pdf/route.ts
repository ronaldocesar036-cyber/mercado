import { NextResponse } from 'next/server';
import { getAnalysis } from '@/lib/storage';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id obrigatório' }, { status: 400 });

  const analysis = getAnalysis(id);
  if (!analysis) return NextResponse.json({ error: 'análise não encontrada' }, { status: 404 });

  const text = [
    'RELATÓRIO EXECUTIVO - VIVEZA PRICING INTELLIGENCE',
    `Data: ${new Date(analysis.createdAt).toLocaleString('pt-BR')}`,
    '',
    analysis.executiveSummary,
    '',
    ...analysis.items.slice(0, 20).map((item) =>
      `${item.input.factoryCode} | R$ ${item.input.grossPrice.toFixed(2)} | Ação: ${item.recommendation.action} | ${item.recommendation.reason}`
    )
  ].join('\n');

  return new NextResponse(text, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="relatorio-${id}.pdf"`
    }
  });
}
