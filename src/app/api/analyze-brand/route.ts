import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { formatGeminiError, generateWithActiveModel, getAiClient } from '@/lib/geminiServer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const brief = body?.brief;
    if (!brief || !brief.brandName || !brief.websiteUrl) {
      return NextResponse.json(
        { error: 'Nedostaju obavezni podaci brifa (naziv brenda i web-stranica).' },
        { status: 400 }
      );
    }

    const ai = getAiClient();
    const langLabel = brief.language === 'en' ? 'English' : 'Croatian (hrvatski)';
    const urlsList = [brief.websiteUrl, ...(brief.referenceUrls || [])].filter(Boolean).join(', ');

    const groundingPrompt = `You are a senior brand strategist and social media researcher.
Research the real brand "${brief.brandName}" (Instagram: ${brief.instagramHandle}, Website/References: ${urlsList}).
User brief context:
- Products to promote: ${brief.productsToPromote}
- Target audience: ${brief.targetAudience}
- Campaign goals: ${brief.campaignGoals}
- Inspiration/notes: ${brief.inspirationNotes}

Use Google Search and URL Context to inspect the official website, webshop, product catalog, and public footprint.
Carefully distinguish:
1. Verified facts directly observed on the official website or search results (exact product names, categories, positioning, visual colors, official messaging). Never invent prices, nutritional numbers, or real-person quotes if not explicitly found.
2. Informed assumptions where data is inferred rather than directly observed.
3. Unavailable sources (e.g., private Instagram Insights, login-gated Instagram posts or engagement metrics that cannot be programmatically read).

Write your research findings clearly in ${langLabel}.`;

    const { response: groundedResp, modelUsed } = await generateWithActiveModel(ai, {
      contents: groundingPrompt,
      config: {
        tools: [{ googleSearch: {} }, { urlContext: {} }],
      },
    });

    const groundedNotes = groundedResp.text ?? '';
    const rawChunks = groundedResp.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const extractedSources: Array<{ title: string; url: string }> = [];
    const seenUrls = new Set<string>();

    for (const chunk of rawChunks) {
      const uri = chunk.web?.uri;
      const title = chunk.web?.title;
      if (uri && !seenUrls.has(uri)) {
        seenUrls.add(uri);
        extractedSources.push({ title: title || uri, url: uri });
      }
    }
    if (!seenUrls.has(brief.websiteUrl)) {
      extractedSources.unshift({ title: `${brief.brandName} — Službena stranica`, url: brief.websiteUrl });
    }

    const structurePrompt = `Convert the following grounded brand research into a structured Brand Analysis dossier in ${langLabel}.
Keep facts strictly faithful to the research notes. Provide 3-4 realistic brand hex color swatches.

RESEARCH NOTES:
${groundedNotes}

BRAND INPUT:
Brand: ${brief.brandName} (${brief.instagramHandle})
Website: ${brief.websiteUrl}
Products: ${brief.productsToPromote}`;

    const { response: structuredResp } = await generateWithActiveModel(ai, {
      contents: structurePrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            brandSummary: { type: Type.STRING },
            toneOfVoice: { type: Type.STRING },
            audienceProfile: { type: Type.STRING },
            coreThemes: { type: Type.ARRAY, items: { type: Type.STRING } },
            visualStyle: { type: Type.STRING },
            colorPalette: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  hex: { type: Type.STRING },
                  usage: { type: Type.STRING },
                },
                required: ['name', 'hex', 'usage'],
              },
            },
            productAndPeopleGuidance: { type: Type.STRING },
            verifiedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
            unavailableSources: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'brandSummary',
            'toneOfVoice',
            'audienceProfile',
            'coreThemes',
            'visualStyle',
            'colorPalette',
            'productAndPeopleGuidance',
            'verifiedFacts',
            'assumptions',
            'unavailableSources',
          ],
        },
      },
    });

    const parsed = JSON.parse((structuredResp.text ?? '{}').trim());
    return NextResponse.json({
      ...parsed,
      keySources: extractedSources.slice(0, 8),
      promptUsed: groundingPrompt,
      modelUsed,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
