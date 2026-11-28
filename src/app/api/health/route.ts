import { NextResponse } from 'next/server';
import { DEFAULT_GEMINI_MODEL } from '@/lib/geminiServer';

export async function GET() {
  return NextResponse.json({
    ok: true,
    model: DEFAULT_GEMINI_MODEL,
    hasKey: Boolean(process.env.GEMINI_API_KEY),
  });
}
