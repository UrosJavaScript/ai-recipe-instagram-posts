import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { formatGeminiError, generateWithActiveModel, getAiClient } from '@/lib/geminiServer';

export async function POST(req: NextRequest) {
  try {
    const { brief, analysis } = await req.json();
    if (!brief || !analysis) {
      return NextResponse.json(
        { error: 'Potrebni su brif i analiza brenda za planiranje sadržaja.' },
        { status: 400 }
      );
    }

    const ai = getAiClient();
    const langLabel = brief.language === 'en' ? 'English' : 'Croatian (hrvatski)';

    const planPrompt = `You are a creative director planning 3 complementary Instagram posts for "${brief.brandName}" (${brief.instagramHandle}).
Output language: ${langLabel}.

BRAND ANALYSIS SUMMARY:
- Tone: ${analysis.toneOfVoice}
- Audience: ${analysis.audienceProfile}
- Visual Style: ${analysis.visualStyle}
- Verified Facts: ${(analysis.verifiedFacts || []).join(' | ')}
- Products to Promote: ${brief.productsToPromote}
- Goals: ${brief.campaignGoals}

Create a 3-post Instagram campaign plan:
- Post 1: Format "Slika (4:5)" (slideCount: 1) — Product showcase or high-impact visual story.
- Post 2: Format "Karusel (4 slajda)" (slideCount: 4) — Educational / pairing / saves-driven multi-slide carousel.
- Post 3: Format "Story niz (3 kadra)" (slideCount: 3) — Interactive community / behind-the-scenes / purchase-intent 3-frame Story sequence.

For each post provide:
- postNumber (1, 2, or 3)
- title
- goal (e.g., Edukacija i spremanja, Predstavljanje proizvoda i interes za kupnju, Angažman zajednice i reakcije)
- format (exact string from the 3 formats above)
- concept (concrete scene & messaging angle grounded in verified brand facts; no invented prices or fake claims)
- brandFitRationale (why this fits the brand's tone, audience, and goals)
- visualPrompt (detailed photographic / art direction prompt in English preserving brand colors and packaging accuracy)
- slideCount`;

    const { response, modelUsed } = await generateWithActiveModel(ai, {
      contents: planPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strategySummary: { type: Type.STRING },
            posts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  postNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  goal: { type: Type.STRING },
                  format: { type: Type.STRING },
                  concept: { type: Type.STRING },
                  brandFitRationale: { type: Type.STRING },
                  visualPrompt: { type: Type.STRING },
                  slideCount: { type: Type.INTEGER },
                },
                required: [
                  'postNumber',
                  'title',
                  'goal',
                  'format',
                  'concept',
                  'brandFitRationale',
                  'visualPrompt',
                  'slideCount',
                ],
              },
            },
          },
          required: ['strategySummary', 'posts'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({
      ...parsed,
      promptUsed: planPrompt,
      modelUsed,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
