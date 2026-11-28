import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { formatGeminiError, generateWithActiveModel, getAiClient } from '@/lib/geminiServer';

export async function POST(req: NextRequest) {
  try {
    const { brief, post, instruction } = await req.json();
    if (!post || !instruction) {
      return NextResponse.json(
        { error: 'Potrebni su objava i uputa za doradu.' },
        { status: 400 }
      );
    }

    const ai = getAiClient();
    const langLabel = brief?.language === 'en' ? 'English' : 'Croatian (hrvatski)';

    const refinePrompt = `Refine the following Instagram post for "${brief?.brandName || 'Dida Boža'}" in ${langLabel} according to the editor's instruction.
Keep the exact same slide count (${post.slides?.length || 1}) and aspect ratios, preserve verified product facts, and do not invent prices.

EDITOR INSTRUCTION:
"${instruction}"

CURRENT POST JSON:
${JSON.stringify(post, null, 2)}`;

    const { response, modelUsed } = await generateWithActiveModel(ai, {
      contents: refinePrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hook: { type: Type.STRING },
            caption: { type: Type.STRING },
            cta: { type: Type.STRING },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            altText: { type: Type.STRING },
            changeSummary: { type: Type.STRING },
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  slideNumber: { type: Type.INTEGER },
                  aspectRatio: { type: Type.STRING },
                  kicker: { type: Type.STRING },
                  headline: { type: Type.STRING },
                  subheadline: { type: Type.STRING },
                  ctaBadge: { type: Type.STRING },
                  bgHex: { type: Type.STRING },
                  accentHex: { type: Type.STRING },
                  textHex: { type: Type.STRING },
                  layoutVariant: { type: Type.STRING },
                  visualPrompt: { type: Type.STRING },
                },
                required: [
                  'slideNumber',
                  'aspectRatio',
                  'kicker',
                  'headline',
                  'subheadline',
                  'ctaBadge',
                  'bgHex',
                  'accentHex',
                  'textHex',
                  'layoutVariant',
                  'visualPrompt',
                ],
              },
            },
          },
          required: ['hook', 'caption', 'cta', 'hashtags', 'altText', 'changeSummary', 'slides'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({ ...parsed, modelUsed });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
