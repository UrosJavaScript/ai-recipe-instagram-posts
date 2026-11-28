import { GoogleGenAI } from '@google/genai';

export const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const FALLBACK_STUDIO_MODEL = 'gemini-4-hydrogen';

export function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY nije konfiguriran na serveru (.env.local ili Secrets).');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateWithActiveModel(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_GEMINI_MODEL,
      ...params,
    });
    return { response, modelUsed: DEFAULT_GEMINI_MODEL };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (
      DEFAULT_GEMINI_MODEL !== FALLBACK_STUDIO_MODEL &&
      (msg.includes('404') || msg.includes('NOT_FOUND') || msg.includes('not found'))
    ) {
      const response = await ai.models.generateContent({
        model: FALLBACK_STUDIO_MODEL,
        ...params,
      });
      return { response, modelUsed: FALLBACK_STUDIO_MODEL };
    }
    throw err;
  }
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: raw };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API ključ nije valjan ili nema dopuštenje. Provjeri GEMINI_API_KEY na serveru.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Dosegnuto je ograničenje zahtjeva (429). Pokušaj ponovno za nekoliko sekundi.',
    };
  }
  return { status: 500, message: raw || 'Neočekivana pogreška na serveru.' };
}
