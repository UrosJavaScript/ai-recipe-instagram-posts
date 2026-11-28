"use client";

import React, { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { RecipeRunState } from "../types";
import {
  buildDeliverablesMarkdown,
  buildRecipeMarkdown,
} from "../utils/exportPackage";

interface RecipeViewProps {
  state: RecipeRunState;
}

export const RecipeView: React.FC<RecipeViewProps> = ({ state }) => {
  const [copiedSummary, setCopiedSummary] = useState(false);

  const activeModel =
    state.modelUsed ||
    state.analysis?.modelUsed ||
    state.plan?.modelUsed ||
    "gemini-2.5-flash (GEMINI_MODEL)";

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(fullSummaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  const downloadTextFile = (
    filename: string,
    content: string,
    mime: string,
  ) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const fullSummaryText = `${buildDeliverablesMarkdown(state)}\n\n${buildRecipeMarkdown(state)}`;
  const fullJsonText = JSON.stringify(state, null, 2);

  const phasesSummary = [
    {
      id: "01",
      name: "Brifing i ulazi",
      input:
        "Instagram profil, webshop link, proizvodi, publika, lokalne ili referentne slike.",
      process:
        "Validacija i strukturiranje brifa te automatsko spremanje u localStorage.",
      output: "Strukturirani JSON brif spreman za Fazu 2.",
    },
    {
      id: "02",
      name: "Analiza brenda",
      input: "Strukturirani JSON brif iz Faze 1.",
      process: `Next.js API ruta (/api/analyze-brand) s modelom ${activeModel} (googleSearch + urlContext + responseSchema) ili lokalni Dida Boža demo simulator.`,
      output: "Ton, publika, paleta, provjerene činjenice i pretpostavke.",
    },
    {
      id: "03",
      name: "Plan 3 objave",
      input: "Uređeni i odobreni dosje brenda iz Faze 2.",
      process:
        "Planiranje tri komplementarna formata (Slika 4:5, Karusel 4 slajda, Story niz 3 kadra).",
      output: "Plan za Objave 1, 2 i 3 s konceptom, ciljem i promptovima.",
    },
    {
      id: "04",
      name: "Izrada i dorada objava",
      input: "Plan sadržaja + odabrane ili učitane fotografije.",
      process:
        "Generiranje tekstova, slajdova redom i 1080px Canvas PNG renderiranje + dorada.",
      output: "3 gotove objave spremne za objavu i izvoz.",
    },
    {
      id: "05",
      name: "Pregled recepta i izvoz",
      input: "Finalne objave, promptovi i zapisi dorada.",
      process:
        "Kontrola kvalitete, generiranje JSON + Markdown paketa, ZIP i A4 PDF izvještaja.",
      output: "Ponovljiv paket za predaju i nastavak rada.",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs text-[#9A3412]">
            Ponovljivost · Izvoz
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-stone-900">
            Recept, promptovi i izvoz paketa
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-600">
            Preuzmi ili kopiraj cijeli JSON projekt i tekstualni sažetak kako bi
            se postupak mogao ponoviti ili nastaviti od spremljene faze.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
          >
            {copiedSummary ? (
              <Check className="h-3.5 w-3.5 text-[#3F6212]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>
              {copiedSummary ? "Sažetak kopiran" : "Kopiraj tekstualni sažetak"}
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                "dida-boza-sazetak.md",
                fullSummaryText,
                "text/markdown",
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Preuzmi sažetak (.md)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                "dida-boza-projekt.json",
                fullJsonText,
                "application/json",
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white hover:bg-stone-800 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Preuzmi JSON</span>
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="font-editorial text-lg font-semibold text-stone-900">
          ✔ Razložene faze (Ulaz → Obrada → Međurezultat)
        </h2>
        <div className="mt-4 divide-y divide-stone-100">
          {phasesSummary.map((p) => (
            <div key={p.id} className="grid gap-4 py-4 md:grid-cols-12">
              <div className="md:col-span-3">
                <p className="font-mono text-xs text-[#9A3412]">{p.id}</p>
                <h3 className="text-sm font-semibold text-stone-900">
                  {p.name}
                </h3>
              </div>
              <div className="md:col-span-3">
                <p className="text-xs font-semibold text-stone-500">Ulaz</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">
                  {p.input}
                </p>
              </div>
              <div className="md:col-span-3">
                <p className="text-xs font-semibold text-stone-500">Obrada</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">
                  {p.process}
                </p>
              </div>
              <div className="md:col-span-3">
                <p className="text-xs font-semibold text-stone-500">
                  Međurezultat
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">
                  {p.output}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
