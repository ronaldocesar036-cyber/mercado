import { NextResponse } from 'next/server';
import { parseSpreadsheet } from '@/lib/importer';

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Arquivo não enviado.' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const parsed = parseSpreadsheet(buffer);
  return NextResponse.json(parsed);
}
