import * as XLSX from 'xlsx';
import { z } from 'zod';
import { InputItem } from './types';

const rowSchema = z.object({
  factoryCode: z.string().min(1),
  grossPrice: z.number().positive()
});

function normalizePrice(value: string | number): number {
  if (typeof value === 'number') return value;
  const normalized = value.replace(/\./g, '').replace(',', '.').replace(/[^\d.\-]/g, '');
  return Number(normalized);
}

export function parseSpreadsheet(buffer: Buffer): { items: InputItem[]; warnings: string[] } {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false });

  const warnings: string[] = [];
  const map = new Map<string, InputItem>();

  rows.forEach((row, index) => {
    const [factoryCodeRaw, grossPriceRaw] = row as [string, string | number];
    if (index === 0 && String(factoryCodeRaw).toLowerCase().includes('codigo')) return;
    if (!factoryCodeRaw || grossPriceRaw == null) {
      warnings.push(`Linha ${index + 1} ignorada por dados faltantes.`);
      return;
    }

    const candidate = {
      factoryCode: String(factoryCodeRaw).trim(),
      grossPrice: normalizePrice(grossPriceRaw)
    };

    const parsed = rowSchema.safeParse(candidate);
    if (!parsed.success) {
      warnings.push(`Linha ${index + 1} inválida.`);
      return;
    }

    if (map.has(candidate.factoryCode)) {
      warnings.push(`Código duplicado ${candidate.factoryCode} consolidado pela última ocorrência.`);
    }

    map.set(candidate.factoryCode, parsed.data);
  });

  return { items: [...map.values()], warnings };
}
