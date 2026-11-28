import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { formatGeminiError, generateWithActiveModel, getAiClient } from '@/lib/geminiServer';

export async function POST(req: NextRequest) {
  try {
    const { brief, analysis, plan } = await req.json();
    if (!brief || !analysis || !plan) {
      return NextResponse.json(
        { error: 'Nedostaju podaci plana sadržaja za izradu objava.' },
        { status: 400 }
      );
    }

    const ai = getAiClient();
    const langLabel = brief.language === 'en' ? 'English' : 'Croatian (hrvatski)';
    const primaryColor = analysis.colorPalette?.[0]?.hex || '#1C1917';
    const accentColor = analysis.colorPalette?.[1]?.hex || '#9A3412';

    const producePrompt = `You are a senior social copywriter and art director producing 3 finished Instagram posts for "${brief.brandName}" (${brief.instagramHandle}) in ${langLabel}.

BRAND CONTEXT:
- Tone: ${analysis.toneOfVoice}
- Brand Colors: Primary ${primaryColor}, Accent ${accentColor}
- Verified Facts (use ONLY verified facts, never invent prices or fake quotes): ${(analysis.verifiedFacts || []).join(' | ')}

CONTENT PLAN:
${JSON.stringify(plan.posts, null, 2)}

Produce all 3 posts with complete publication-ready copy and exact slide art-direction specs:
- Post 1 ("Slika (4:5)"): 1 slide with aspectRatio "3:4"
- Post 2 ("Karusel (4 slajda)"): 4 ordered slides with aspectRatio "1:1"
- Post 3 ("Story niz (3 kadra)"): 3 ordered frames with aspectRatio "9:16"

For each slide keep overlay text punchy and readable on mobile:
- kicker: 2–4 words max
- headline: 4–8 words max
- subheadline: 8–16 words max
- ctaBadge: 2–4 words max
- bgHex, accentHex, textHex: valid 6-char hex codes matching the brand palette with high WCAG contrast
- layoutVariant: one of "editorial-bottom", "split-top", "minimal-center", "story-frame"`;

    const { response, modelUsed } = await generateWithActiveModel(ai, {
      contents: producePrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            posts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  postNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  format: { type: Type.STRING },
                  goal: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                  hook: { type: Type.STRING },
                  caption: { type: Type.STRING },
                  cta: { type: Type.STRING },
                  hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  altText: { type: Type.STRING },
                  humanNotes: { type: Type.STRING },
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
                required: [
                  'postNumber',
                  'title',
                  'format',
                  'goal',
                  'rationale',
                  'hook',
                  'caption',
                  'cta',
                  'hashtags',
                  'altText',
                  'humanNotes',
                  'slides',
                ],
              },
            },
          },
          required: ['posts'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({ posts: parsed.posts || [], modelUsed });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
