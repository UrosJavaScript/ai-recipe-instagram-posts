'use client';

import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Layers } from 'lucide-react';
import { RecipeRunState } from '../types';
import { SlidePreviewCard } from './SlidePreviewCard';

interface DeliverablesViewProps {
  state: RecipeRunState;
  onJumpToWorkspace: () => void;
}

export const DeliverablesView: React.FC<DeliverablesViewProps> = ({ state, onJumpToWorkspace }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [instagramFrame, setInstagramFrame] = useState<boolean>(true);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (state.finishedPosts.length === 0) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-stone-200 bg-white p-12 text-center">
        <Layers className="mx-auto h-8 w-8 text-stone-400" />
        <h2 className="font-editorial mt-4 text-lg font-semibold text-stone-900">
          Tri objave još nisu generirane
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
          Pokreni Faze 1–4 u radnom prostoru za vlastiti brend ili učitaj Dida Boža predložak.
        </p>
        <button
          type="button"
          onClick={onJumpToWorkspace}
          className="mt-6 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800 whitespace-nowrap"
        >
          Otvori radni prostor
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs text-[#9A3412]">
            {state.brief.brandName} · {state.brief.instagramHandle} · Tri završne objave
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-stone-900">
            Završni materijali spremni za objavu
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-600">
            Jasno označene Objave 1, 2 i 3 sa svim slajdovima redom, pripadajućim tekstovima, hashtagovima, alt-tekstom i obrazloženjem za brend.
          </p>
        </div>

        <div className="flex items-center gap-1 self-start rounded-lg bg-[#F3EFE7] p-1">
          <button
            type="button"
            onClick={() => setInstagramFrame(true)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              instagramFrame ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            IG okvir
          </button>
          <button
            type="button"
            onClick={() => setInstagramFrame(false)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              !instagramFrame ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Čisti medij
          </button>
        </div>
      </div>

      {state.analysis && (
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Odabir brenda i kontekst</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{state.brief.selectionRationale}</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Provjereni izvori</h2>
              <ul className="mt-2 space-y-1.5 text-sm">
                {state.analysis.keySources.map((src, idx) => (
                  <li key={idx}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-stone-700 underline decoration-stone-300 underline-offset-4 hover:text-[#9A3412]"
                    >
                      <span>{src.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-8">
        {state.finishedPosts.map((post) => {
          const fullCopy = `${post.hook}\n\n${post.caption}\n\n${post.cta}\n\n${post.hashtags.join(' ')}`;
          return (
            <section key={post.postNumber} className="rounded-xl border border-stone-200 bg-white p-6 md:p-8">
              <div className="flex flex-col gap-3 border-b border-stone-100 pb-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-mono text-xs text-[#9A3412]">
                    Objava {post.postNumber} · {post.format} · {post.goal}
                  </p>
                  <h2 className="font-editorial mt-1 text-2xl font-semibold text-stone-900">
                    {post.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(`post-${post.postNumber}`, fullCopy)}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 whitespace-nowrap shrink-0"
                >
                  {copiedId === `post-${post.postNumber}` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#3F6212]" />
                      <span>Kopirano</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Kopiraj cijeli tekst</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-6 grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <p className="mb-4 text-xs font-medium text-stone-500">
                    Završni vizuali ({post.slides.length}{' '}
                    {post.slides.length === 1 ? 'slajd' : post.slides.length < 5 ? 'slajda redom' : 'slajdova'})
                  </p>
                  <div
                    className={`grid gap-5 ${
                      post.slides.length === 1
                        ? 'grid-cols-1 max-w-sm'
                        : post.slides.length === 3
                          ? 'grid-cols-1 sm:grid-cols-3'
                          : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {post.slides.map((slide) => (
                      <SlidePreviewCard
                        key={slide.slideNumber}
                        slide={slide}
                        brandName={state.brief.brandName}
                        instagramHandle={state.brief.instagramHandle}
                        uploadedAssets={state.brief.uploadedAssets}
                        postNumber={post.postNumber}
                        showInstagramFrame={instagramFrame}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-5 lg:col-span-5">
                  <div>
                    <h3 className="text-xs font-semibold text-stone-500">Hook</h3>
                    <p className="mt-1 text-sm font-semibold text-stone-900">{post.hook}</p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-stone-500">Tekst objave</h3>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                      {post.caption}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-stone-500">Poziv na akciju (CTA)</h3>
                    <p className="mt-1 text-sm font-medium text-stone-900">{post.cta}</p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-stone-500">Hashtagovi</h3>
                    <p className="mt-1 font-mono text-xs text-stone-600">{post.hashtags.join(' ')}</p>
                  </div>

                  <div className="border-t border-stone-100 pt-4">
                    <h3 className="text-xs font-semibold text-stone-500">Zašto odgovara brendu</h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">{post.rationale}</p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-stone-500">Alt tekst za pristupačnost</h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">{post.altText}</p>
                  </div>

                  {post.humanNotes && (
                    <div className="rounded-lg bg-[#FAF8F4] p-3.5">
                      <h3 className="text-xs font-semibold text-stone-800">Napomena o doradi</h3>
                      <p className="mt-1 text-xs leading-relaxed text-stone-600">{post.humanNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
