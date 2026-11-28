'use client';

import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { RecipeRunState } from '../types';
import { buildDeliverablesMarkdown, buildRecipeMarkdown } from '../utils/exportPackage';

interface RecipeViewProps {
  state: RecipeRunState;
}

export const RecipeView: React.FC<RecipeViewProps> = ({ state }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeModel =
    state.modelUsed ||
    state.analysis?.modelUsed ||
    state.plan?.modelUsed ||
    'gemini-2.5-flash (GEMINI_MODEL)';

  const copyBlock = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const downloadTextFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const masterAgentPrompt = `Uloga: Senior brand strateg i Instagram kreativni direktor.
Zadatak: Pretvori Instagram brend u 3 gotove objave kroz 5 strogih faza.

FAZA 1 (BRIFING):
- Brend: ${state.brief.brandName || 'Dida Boža'} (${state.brief.instagramHandle || '@didaboza'})
- Webshop/Izvor: ${state.brief.websiteUrl || 'https://didaboza.hr'}
- Proizvodi: ${state.brief.productsToPromote || 'Ekološki džem od smokve, sok od mandarine'}
- Publika: ${state.brief.targetAudience || 'Ljubitelji mediteranske i ekološke hrane'}
- Ciljevi: ${state.brief.campaignGoals || 'Spremanja, komentari i interes za kupnju'}

FAZA 2 (ANALIZA BRENDA):
- Istraži službenu web-stranicu i javno dostupne izvore.
- Razdvoji: (A) Provjerene činjenice, (B) Pretpostavke / napomene, (C) Nedostupne izvore.
- Ne izmišljaj cijene, nutritivne brojke niti izjave stvarnih osoba.

FAZA 3 (PLAN 3 OBJAVE):
- 1) Slika 4:5 (emotivno-produktna priča)
- 2) Karusel od 4 slajda (edukacija / gastro sparivanja za spremanja)
- 3) Story niz od 3 kadra 9:16 (interakcija zajednice i link na webshop)

FAZA 4 (IZRADA I DORADA OBJAVA):
- Za svaku objavu isporuči: Hook, puni tekst, CTA, hashtagove, alt tekst te za svaki slajd redom: kicker, naslov, podnaslov, paletu boja i vizualni prompt.

FAZA 5 (PROVJERA I IZVOZ):
- Provjeri dosljednost pakiranja i činjenica prije izvoza PNG slika, JSON-a i sažetka.`;

  const envTemplate = `# .env.example — Kopiraj u .env.local za lokalno testiranje (nikad ne commitaj stvarni ključ)
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
GEMINI_MODEL="gemini-2.5-flash"
APP_URL="http://localhost:3000"`;

  const fullSummaryText = `${buildDeliverablesMarkdown(state)}\n\n${buildRecipeMarkdown(state)}`;
  const fullJsonText = JSON.stringify(state, null, 2);

  const phasesSummary = [
    {
      id: '01',
      name: 'Brifing i ulazi',
      input: 'Instagram profil, webshop link, proizvodi, publika, lokalne ili referentne slike.',
      process: 'Validacija i strukturiranje brifa te automatsko spremanje u localStorage.',
      output: 'Strukturirani JSON brif spreman za Fazu 2.',
    },
    {
      id: '02',
      name: 'Analiza brenda',
      input: 'Strukturirani JSON brif iz Faze 1.',
      process: `Next.js API ruta (/api/analyze-brand) s modelom ${activeModel} (googleSearch + urlContext + responseSchema) ili lokalni Dida Boža demo simulator.`,
      output: 'Ton, publika, paleta, provjerene činjenice i pretpostavke.',
    },
    {
      id: '03',
      name: 'Plan 3 objave',
      input: 'Uređeni i odobreni dosje brenda iz Faze 2.',
      process: 'Planiranje tri komplementarna formata (Slika 4:5, Karusel 4 slajda, Story niz 3 kadra).',
      output: 'Plan za Objave 1, 2 i 3 s konceptom, ciljem i promptovima.',
    },
    {
      id: '04',
      name: 'Izrada i dorada objava',
      input: 'Plan sadržaja + odabrane ili učitane fotografije.',
      process: 'Generiranje tekstova, slajdova redom i 1080px Canvas PNG renderiranje + dorada.',
      output: '3 gotove objave spremne za objavu i izvoz.',
    },
    {
      id: '05',
      name: 'Pregled recepta i izvoz',
      input: 'Finalne objave, promptovi i zapisi dorada.',
      process: 'Kontrola kvalitete, generiranje JSON + Markdown paketa, ZIP i A4 PDF izvještaja.',
      output: 'Ponovljiv paket za predaju i nastavak rada.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs text-[#9A3412]">Ponovljivost · Izvoz · Next.js App Router</p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-stone-900">
            Recept, promptovi i izvoz paketa
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-600">
            Preuzmi ili kopiraj cijeli JSON projekt i tekstualni sažetak kako bi se postupak mogao ponoviti ili nastaviti od spremljene faze.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => copyBlock('summary', fullSummaryText)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
          >
            {copiedKey === 'summary' ? <Check className="h-3.5 w-3.5 text-[#3F6212]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'summary' ? 'Sažetak kopiran' : 'Kopiraj tekstualni sažetak'}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile('dida-boza-sazetak.md', fullSummaryText, 'text/markdown')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Preuzmi sažetak (.md)</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile('dida-boza-projekt.json', fullJsonText, 'application/json')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white hover:bg-stone-800 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Preuzmi JSON</span>
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="font-editorial text-lg font-semibold text-stone-900">
          1. Razložene faze (Ulaz → Obrada → Međurezultat)
        </h2>
        <div className="mt-4 divide-y divide-stone-100">
          {phasesSummary.map((p) => (
            <div key={p.id} className="grid gap-4 py-4 md:grid-cols-12">
              <div className="md:col-span-3">
                <p className="font-mono text-xs text-[#9A3412]">{p.id}</p>
                <h3 className="text-sm font-semibold text-stone-900">{p.name}</h3>
              </div>
              <div className="md:col-span-3">
                <p className="text-xs font-semibold text-stone-500">Ulaz</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">{p.input}</p>
              </div>
              <div className="md:col-span-3">
                <p className="text-xs font-semibold text-stone-500">Obrada</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">{p.process}</p>
              </div>
              <div className="md:col-span-3">
                <p className="text-xs font-semibold text-stone-500">Međurezultat</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">{p.output}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-stone-900">
              2. Izvršivi prompt za ponavljanje postupka
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              Može se kopirati u chat ili agentsko okruženje (Claude Code, ChatGPT, Gemini) za ponavljanje procesa.
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyBlock('master', masterAgentPrompt)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap shrink-0"
          >
            {copiedKey === 'master' ? <Check className="h-3.5 w-3.5 text-[#3F6212]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'master' ? 'Kopirano' : 'Kopiraj prompt'}</span>
          </button>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-stone-900 p-4 font-mono text-xs leading-relaxed text-stone-100">
          {masterAgentPrompt}
        </pre>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-editorial text-lg font-semibold text-stone-900">
            3. Konfiguracija (.env.example) i pokretanje
          </h2>
          <pre className="mt-3 rounded-lg bg-stone-900 p-3.5 font-mono text-xs text-stone-100">{envTemplate}</pre>
          <p className="mt-3 text-xs leading-relaxed text-stone-600">
            API ključ se čita isključivo na server-side Next.js API rutama iz{' '}
            <span className="font-mono">process.env.GEMINI_API_KEY</span>. Za lokalno pokretanje pokreni{' '}
            <span className="font-mono">npm install && npm run dev</span> i otvori{' '}
            <span className="font-mono">http://localhost:3000</span>.
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-editorial text-lg font-semibold text-stone-900">
            4. Struktura Next.js (App Router) projekta
          </h2>
          <pre className="mt-3 rounded-lg bg-[#FAF8F4] border border-stone-200 p-3.5 font-mono text-[11px] leading-relaxed text-stone-800">{`public/images/              # Originalne studijske fotografije
src/
  app/
    layout.tsx              # Root layout i Google fontovi
    globals.css             # Tailwind CSS + A4 print pravila
    page.tsx                # Glavno sučelje studija
    api/
      health/route.ts       # Provjera ključa i modela
      analyze-brand/route.ts
      plan-content/route.ts
      produce-posts/route.ts
      refine-post/route.ts
  lib/geminiServer.ts       # Server-side @google/genai klijent
  utils/
    localSimulator.ts       # Offline Dida Boža fallback generator
    canvasRenderer.ts       # 1080px PNG generator slajdova
    exportPackage.ts        # ZIP, Markdown i JSON izvoz
  components/               # WorkspaceView, DeliverablesView, RecipeView, PdfReportView`}</pre>
        </div>
      </section>
    </div>
  );
};
