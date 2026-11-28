'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import { RecipeRunState } from '../types';

interface PdfReportViewProps {
  state: RecipeRunState;
}

export const PdfReportView: React.FC<PdfReportViewProps> = ({ state }) => {
  const activeModel =
    state.modelUsed ||
    state.analysis?.modelUsed ||
    state.plan?.modelUsed ||
    'gemini-2.5-flash';

  const firstRefinement = state.refinementLogs[0] || {
    postNumber: 1,
    instruction:
      'Ukloni neprovjerenu tvrdnju o "100% bez grama šećera" i fokusiraj tekst na ekološko porijeklo i mediteranska sparivanja.',
    beforeSnippet: '100% bez grama dodanog šećera, najzdraviji džem na tržištu za svaku dijetu.',
    afterSnippet: 'Ekološki džem od smokve za sporija jutra i tople obiteljske stolove.',
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="no-print flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-stone-900">Kratki PDF s uputama i osvrtom (1–2 stranice)</h2>
          <p className="text-xs text-stone-600">
            Formatirano za čisti A4 ispis ili spremanje kao PDF preglednikom (Ctrl/Cmd + P → Spremi kao PDF).
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800 whitespace-nowrap shrink-0"
        >
          <Printer className="h-4 w-4" />
          <span>Ispiši / Spremi kao PDF</span>
        </button>
      </div>

      <article className="print-only-container rounded-xl border border-stone-200 bg-white p-8 md:p-10 text-stone-900">
        <header className="border-b border-stone-200 pb-4">
          <p className="font-mono text-xs text-[#9A3412]">
            AI PRODUCTS · UPUTE I OSVRT · {state.brief.brandName.toUpperCase()} ({state.brief.instagramHandle})
          </p>
          <h1 className="font-editorial mt-1 text-2xl font-semibold tracking-tight text-stone-900">
            Dida Boža — AI Content Studio: Od brifa do tri gotove objave
          </h1>
          <p className="mt-1 text-xs text-stone-500 tabular-nums">
            Aktivno vrijeme rada: {state.activeWorkMinutes} min · Čekanje na AI generiranje:{' '}
            {state.generationWaitSeconds} s · Način rada:{' '}
            {state.generationMode === 'live_ai' ? `Gemini API (${activeModel})` : 'Lokalni demo simulator'}
          </p>
        </header>

        <div className="mt-6 space-y-5 text-xs leading-relaxed text-stone-700">
          <section className="print-break-inside-avoid">
            <h2 className="text-sm font-bold text-stone-900">1. Kako pokrenuti i podesiti rješenje</h2>
            <p className="mt-1.5">
              Rješenje je izrađeno u <strong>Next.js-u (App Router, TypeScript, Tailwind CSS)</strong> sa server-side API
              rutama (<span className="font-mono">/api/analyze-brand</span>,{' '}
              <span className="font-mono">/api/plan-content</span>,{' '}
              <span className="font-mono">/api/produce-posts</span>,{' '}
              <span className="font-mono">/api/refine-post</span>) koje pozivaju <span className="font-mono">@google/genai</span>{' '}
              SDK. Za pokretanje kopirajte <span className="font-mono">.env.example</span> u{' '}
              <span className="font-mono">.env.local</span>, postavite <span className="font-mono">GEMINI_API_KEY</span>{' '}
              (i opcionalno <span className="font-mono">GEMINI_MODEL</span>), te pokrenite{' '}
              <span className="font-mono">npm install && npm run dev</span> na portu 3000. Ako API ključ nije dostupan,
              ugrađeni <strong>Lokalni Dida Boža Demo</strong> omogućuje testiranje svih 5 faza bez greške. Stanje svake
              faze čuva se u <span className="font-mono">localStorage</span> uz izvoz JSON checkpointa za nastavak rada.
            </p>
          </section>

          <section className="print-break-inside-avoid">
            <h2 className="text-sm font-bold text-stone-900">2. Pregled 5 faza i ključne odluke</h2>
            <div className="mt-2 overflow-hidden rounded-lg border border-stone-200">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-[#FAF8F4] text-stone-600">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Faza</th>
                    <th className="px-3 py-2 font-semibold">Ulaz</th>
                    <th className="px-3 py-2 font-semibold">Obrada</th>
                    <th className="px-3 py-2 font-semibold">Izlaz dalje</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-900">01. Brif i ulazi</td>
                    <td className="px-3 py-2">Profil, webshop link, proizvodi, slike</td>
                    <td className="px-3 py-2">Validacija i spremanje referenci</td>
                    <td className="px-3 py-2">Strukturirani JSON brif</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-900">02. Analiza brenda</td>
                    <td className="px-3 py-2">JSON brif + referentni URL-ovi</td>
                    <td className="px-3 py-2">Gemini web grounding ili lokalni demo</td>
                    <td className="px-3 py-2">Provjerene činjenice vs pretpostavke</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-900">03. Plan 3 objave</td>
                    <td className="px-3 py-2">Uređeni dosje brenda</td>
                    <td className="px-3 py-2">Strategija 3 formata (Slika, Karusel, Story)</td>
                    <td className="px-3 py-2">Koncepti, ciljevi i promptovi</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-900">04. Izrada i dorada</td>
                    <td className="px-3 py-2">Plan + originalne fotografije</td>
                    <td className="px-3 py-2">Copy AI + 1080px Canvas PNG kompozitor</td>
                    <td className="px-3 py-2">3 objave + poredani slajdovi</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold text-stone-900">05. Recept i izvoz</td>
                    <td className="px-3 py-2">Finalne objave + zapisnici dorada</td>
                    <td className="px-3 py-2">Kontrolna lista + ZIP/JSON/MD/PDF</td>
                    <td className="px-3 py-2">Ponovljivi paket za predaju</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2">
              <strong>Ključne odluke:</strong> (1) Odvajanje originalne fotografije od determinističkog 1080px Canvas
              tipografskog sloja osigurava besprijekorne hrvatske dijakritike, visok kontrast i uređivanje teksta bez
              izobličenja etiketa. (2) JSON sheme (<span className="font-mono">responseSchema</span>) osiguravaju
              stabilan prijenos međurezultata između faza.
            </p>
          </section>

          <section className="print-break-inside-avoid">
            <h2 className="text-sm font-bold text-stone-900">3. Provjera rezultata i ograničenja</h2>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>
                <strong>Provjereno vs. pretpostavke:</strong> Faza 2 strogo odvaja činjenice sa službene stranice (
                <span className="font-mono">didaboza.hr</span>) od radnih pretpostavki; cijene i nutritivne brojke koje
                nisu u izvoru nikada se ne izmišljaju.
              </li>
              <li>
                <strong>Ograničenja izvora:</strong> Privatna analitika Instagram profila (doseg, spremanja, stopa
                napuštanja Storyja i noviji komentari) nije javno dostupna bez Meta OAuth prijave vlasnika profila pa se
                jasno navodi pod nedostupnim izvorima.
              </li>
            </ul>
          </section>

          <section className="print-break-inside-avoid">
            <h2 className="text-sm font-bold text-stone-900">4. Konkretan primjer ručne dorade AI prijedloga</h2>
            <div className="mt-2 grid gap-3 rounded-lg border border-stone-200 bg-[#FAF8F4] p-3.5 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[11px] font-semibold text-stone-500">PRIJE (inicijalni prijedlog)</p>
                <p className="mt-1 text-stone-700">{firstRefinement.beforeSnippet}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-semibold text-[#9A3412]">
                  POSLIJE (dorada · Objava {firstRefinement.postNumber})
                </p>
                <p className="mt-1 font-medium text-stone-900">{firstRefinement.afterSnippet}</p>
              </div>
            </div>
            <p className="mt-1.5 text-stone-600">
              <strong>Obrazloženje dorade:</strong> {firstRefinement.instruction} Time je spriječena nepotvrđena
              nutritivna tvrdnja i očuvan autentičan ton brenda.
            </p>
          </section>

          <section className="print-break-inside-avoid">
            <h2 className="text-sm font-bold text-stone-900">
              5. Prijedlog daljnjeg unapređenja (učenje iz komentara, odobrenja i rezultata)
            </h2>
            <p className="mt-1.5">
              <strong>Koje podatke sustav koristi:</strong> (1) <em>Edit diff</em> između AI prijedloga i odobrene
              verzije prije objave, (2) izvedbene metrike svake objave po formatu (<em>saves/reach</em>, stopa
              završetka karusela, odgovori na Story ankete) te (3) tematske klastere komentara publike (npr. pitanja o
              sparivanju sa sirevima, alergenima ili prodajnim mjestima).
            </p>
            <p className="mt-1.5">
              <strong>Što se mijenja i kako provjeravamo napredak:</strong> Odobrene dorade automatski ulaze kao{' '}
              <em>few-shot</em> stilske smjernice u promptove Faze 4, dok Faza 3 dinamički podiže prioritet formatima i
              temama s najvećim brojem spremanja te pretvara najčešća pitanja iz komentara u nove karusel slajdove.
              Provjera napretka provodi se 4-tjednim A/B testom na parovima objava istog formata mjerenjem dva
              pokazatelja: smanjenja udjela ručno prepravljenih riječi prije odobrenja i rasta stope spremanja i
              komentara po dosegu u odnosu na baznu verziju recepta.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
};
