import JSZip from 'jszip';
import { RecipeRunState } from '../types';
import { renderSlideToDataUrl } from './canvasRenderer';

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
  const binary = atob(parts[1]);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}

export function buildDeliverablesMarkdown(state: RecipeRunState): string {
  const { brief, analysis, plan, finishedPosts } = state;
  const lines: string[] = [];

  lines.push(`# Tri gotove Instagram objave — ${brief.brandName} (${brief.instagramHandle})`);
  lines.push(`Datum izrade: ${new Date().toLocaleDateString('hr-HR')}`);
  lines.push(`Službena web-stranica: ${brief.websiteUrl}`);
  lines.push('');

  if (brief.selectionRationale) {
    lines.push('## Odabir brenda');
    lines.push(brief.selectionRationale);
    lines.push('');
  }

  if (analysis) {
    lines.push('## Korišteni izvori');
    for (const src of analysis.keySources) {
      lines.push(`- ${src.title}: ${src.url}`);
    }
    lines.push('');
    lines.push('## Provjereni podaci vs. pretpostavke');
    lines.push('**Provjereno:**');
    analysis.verifiedFacts.forEach((f) => lines.push(`- ${f}`));
    lines.push('');
    lines.push('**Pretpostavke:**');
    analysis.assumptions.forEach((a) => lines.push(`- ${a}`));
    lines.push('');
    lines.push('**Nedostupni izvori:**');
    analysis.unavailableSources.forEach((u) => lines.push(`- ${u}`));
    lines.push('');
  }

  if (plan) {
    lines.push('## Plan sadržaja');
    lines.push(plan.strategySummary);
    lines.push('');
  }

  for (const post of finishedPosts) {
    lines.push('---');
    lines.push(`## Objava ${post.postNumber}: ${post.title}`);
    lines.push(`- **Format:** ${post.format}`);
    lines.push(`- **Cilj:** ${post.goal}`);
    lines.push(`- **Obrazloženje:** ${post.rationale}`);
    lines.push('');
    lines.push('### Tekst objave (Caption)');
    lines.push(`**Hook:** ${post.hook}`);
    lines.push('');
    lines.push(post.caption);
    lines.push('');
    lines.push(`**CTA:** ${post.cta}`);
    lines.push('');
    lines.push(`**Hashtagovi:** ${post.hashtags.join(' ')}`);
    lines.push(`**Alt tekst:** ${post.altText}`);
    if (post.humanNotes) {
      lines.push(`**Ljudska dorada:** ${post.humanNotes}`);
    }
    lines.push('');
    lines.push('### Slajdovi / Kadrovi redom');
    for (const slide of post.slides) {
      lines.push(
        `- **Slajd ${slide.slideNumber} (${slide.aspectRatio}):** [${slide.kicker}] ${slide.headline} — ${slide.subheadline} | CTA: ${slide.ctaBadge}`
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function buildRecipeMarkdown(state: RecipeRunState): string {
  const { brief, analysis, plan, refinementLogs } = state;
  const lines: string[] = [];

  lines.push(`# Ponovljivi AI recept — ${brief.brandName}`);
  lines.push('');
  lines.push('## Korišteni modeli i alati');
  lines.push(`- Model: \`${state.modelUsed || state.analysis?.modelUsed || 'gemini-2.5-flash'}\` (\`@google/genai\` server-side SDK putem Next.js Route Handlera)`);
  lines.push('- Alati za provjeru činjenica: `googleSearch` i `urlContext` grounding');
  lines.push('- Strukturirani izlaz: JSON `responseSchema`');
  lines.push('- Vizualni sloj: HTML5 Canvas kompozitor (1080×1350, 1080×1080, 1080×1920 PNG)');
  lines.push('');
  lines.push('## Faza 1: Brifing i ulazi');
  lines.push(`- Brend: ${brief.brandName} (${brief.instagramHandle})`);
  lines.push(`- Web: ${brief.websiteUrl}`);
  lines.push(`- Proizvodi: ${brief.productsToPromote}`);
  lines.push(`- Publika: ${brief.targetAudience}`);
  lines.push(`- Ciljevi: ${brief.campaignGoals}`);
  lines.push('');
  lines.push('## Faza 2: Prompt za analizu brenda');
  lines.push('```text');
  lines.push(analysis?.promptUsed || 'Nije još izvršeno');
  lines.push('```');
  lines.push('');
  lines.push('## Faza 3: Prompt za plan sadržaja');
  lines.push('```text');
  lines.push(plan?.promptUsed || 'Nije još izvršeno');
  lines.push('```');
  lines.push('');
  lines.push('## Faza 4: Vizualni promptovi po objavama');
  state.finishedPosts.forEach((post) => {
    lines.push(`### Objava ${post.postNumber}: ${post.title}`);
    post.slides.forEach((s) => {
      lines.push(`- Slajd ${s.slideNumber}: \`${s.visualPrompt}\``);
    });
  });
  lines.push('');
  if (refinementLogs.length > 0) {
    lines.push('## Primjer ljudske dorade AI prijedloga');
    refinementLogs.forEach((log) => {
      lines.push(`- Objava ${log.postNumber} (${log.instruction})`);
      lines.push(`  - Prije: ${log.beforeSnippet}`);
      lines.push(`  - Poslije: ${log.afterSnippet}`);
    });
  }

  return lines.join('\n');
}

export async function exportSubmissionZip(state: RecipeRunState): Promise<void> {
  const zip = new JSZip();
  const slug = (state.brief.brandName || 'brend')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');

  // Add documentation files
  zip.file('01_tri_objave_i_analiza.md', buildDeliverablesMarkdown(state));
  zip.file('02_recept_i_promptovi.md', buildRecipeMarkdown(state));

  // Add sanitized checkpoint JSON (strip huge base64 uploads if desired or keep resumable)
  const sanitizedState = {
    ...state,
    exportedAt: new Date().toISOString(),
  };
  zip.file('03_stanje_projekta_checkpoint.json', JSON.stringify(sanitizedState, null, 2));

  // Add .env.example template (no secrets)
  zip.file(
    'env.example.txt',
    'GEMINI_API_KEY="YOUR_GEMINI_API_KEY"\nPORT=3000\n'
  );

  // Render every slide to high-res PNG and add into structured folders
  for (const post of state.finishedPosts) {
    const folderName = `objava-${post.postNumber}`;
    for (const slide of post.slides) {
      const dataUrl = await renderSlideToDataUrl(
        slide,
        state.brief.brandName,
        state.brief.instagramHandle,
        state.brief.uploadedAssets
      );
      if (dataUrl) {
        const blob = dataUrlToBlob(dataUrl);
        zip.file(`${folderName}/slajd-${slide.slideNumber}.png`, blob);
      }
    }
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const link = document.createElement('a');
  link.href = url;
  link.download = `recept-studio-${slug || 'paket'}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
