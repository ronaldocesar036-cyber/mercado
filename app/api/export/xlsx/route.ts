import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { getAnalysis } from '@/lib/storage';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id obrigatório' }, { status: 400 });

  const analysis = getAnalysis(id);
  if (!analysis) return NextResponse.json({ error: 'análise não encontrada' }, { status: 404 });

  const rows = analysis.items.map((item) => ({
    codigo: item.input.factoryCode,
    preco_input: item.input.grossPrice,
    media_nacional: item.stats.avgNational,
    media_estadual: item.stats.avgState,
    media_regional: item.stats.avgRegion,
    acao: item.recommendation.action,
    confianca: item.recommendation.confidence,
    justificativa: item.recommendation.reason
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Analise');
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="analise-${id}.xlsx"`
    }
  });
}
