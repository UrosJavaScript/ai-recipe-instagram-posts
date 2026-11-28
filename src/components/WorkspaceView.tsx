'use client';

import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderOpen,
  ImagePlus,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  BrandBrief,
  GenerationMode,
  MainView,
  PhaseId,
  PostFormat,
  RecipeRunState,
  SlideSpec,
  UploadedAsset,
} from '../types';
import { SlidePreviewCard } from './SlidePreviewCard';
import {
  DIDABOZA_PRESET,
  READY_REFERENCE_IMAGES,
  simulatePhase2Analysis,
  simulatePhase3Plan,
  simulatePhase4Posts,
  simulatePhase4Refine,
} from '../utils/localSimulator';

interface WorkspaceViewProps {
  state: RecipeRunState;
  onUpdateState: (updater: (prev: RecipeRunState) => RecipeRunState) => void;
  onSelectPreset: (preset: 'didaboza' | 'gymbeam' | 'custom') => void;
  onResetAll: () => void;
  onNavigateView: (view: MainView) => void;
  onExportZip: () => Promise<void>;
  exportingZip: boolean;
}

const PHASE_META: Array<{
  id: PhaseId;
  num: string;
  label: string;
  input: string;
  process: string;
  output: string;
}> = [
  {
    id: 1,
    num: '01',
    label: 'Brif i ulazi',
    input: 'Instagram profil, webshop link, proizvodi, publika, slike',
    process: 'Validacija i strukturiranje brifa + spremanje referenci',
    output: 'Strukturirani JSON brif za analizu brenda',
  },
  {
    id: 2,
    num: '02',
    label: 'Analiza brenda',
    input: 'JSON brif i referentni URL-ovi iz Faze 1',
    process: 'Gemini API (Web Grounding) ili Dida Boža lokalni simulator',
    output: 'Ton, paleta, publika, provjerene činjenice vs pretpostavke',
  },
  {
    id: 3,
    num: '03',
    label: 'Plan 3 objave',
    input: 'Odobreni i uređeni dosje brenda iz Faze 2',
    process: 'Kreiranje komplementarne 3-dijelne strategije formata',
    output: 'Koncepti, ciljevi i vizualni promptovi za Objave 1, 2 i 3',
  },
  {
    id: 4,
    num: '04',
    label: 'Izrada i dorada',
    input: 'Plan sadržaja + učitane ili gotove referentne fotografije',
    process: 'Generiranje tekstova, redoslijeda slajdova i 1080px PNG vizuala',
    output: 'Tri gotove objave spremne za ručnu ili AI doradu',
  },
  {
    id: 5,
    num: '05',
    label: 'Recept i izvoz',
    input: 'Finalne objave, promptovi i zapisi dorada',
    process: 'Provjera kvalitete, pakiranje JSON + Markdown + ZIP arhive',
    output: 'Ponovljivi paket za predaju i nastavak rada',
  },
];

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  state,
  onUpdateState,
  onSelectPreset,
  onResetAll,
  onNavigateView,
  onExportZip,
  exportingZip,
}) => {
  const [loadingPhase, setLoadingPhase] = useState<PhaseId | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedPostTab, setSelectedPostTab] = useState<1 | 2 | 3>(1);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState<number>(0);
  const [refineInstruction, setRefineInstruction] = useState<string>('');
  const [refining, setRefining] = useState<boolean>(false);
  const [uploadRole, setUploadRole] = useState<UploadedAsset['role']>('product');

  const checkpointInputRef = useRef<HTMLInputElement | null>(null);
  const assetInputRef = useRef<HTMLInputElement | null>(null);

  const currentPhaseInfo = PHASE_META.find((p) => p.id === state.activePhase) || PHASE_META[0];

  const updateBrief = (patch: Partial<BrandBrief>) => {
    onUpdateState((prev) => ({
      ...prev,
      brief: { ...prev.brief, ...patch },
      lastSavedAt: new Date().toISOString(),
    }));
  };

  const handleLoadDidaBozaBrief = () => {
    setErrorMsg(null);
    onUpdateState((prev) => ({
      ...prev,
      brief: { ...DIDABOZA_PRESET.brief },
      lastSavedAt: new Date().toISOString(),
    }));
  };

  const toggleReadyReference = (refImg: (typeof READY_REFERENCE_IMAGES)[number]) => {
    const exists = state.brief.uploadedAssets.some((a) => a.id === refImg.id);
    if (exists) {
      onUpdateState((prev) => ({
        ...prev,
        brief: {
          ...prev.brief,
          uploadedAssets: prev.brief.uploadedAssets.filter((a) => a.id !== refImg.id),
        },
        lastSavedAt: new Date().toISOString(),
      }));
    } else {
      onUpdateState((prev) => ({
        ...prev,
        brief: {
          ...prev.brief,
          uploadedAssets: [
            ...prev.brief.uploadedAssets,
            {
              id: refImg.id,
              name: refImg.name,
              role: refImg.role,
              mimeType: 'image/jpeg',
              dataUrl: refImg.url,
            },
          ],
        },
        lastSavedAt: new Date().toISOString(),
      }));
    }
  };

  const handleAssetUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!dataUrl) return;
        const asset: UploadedAsset = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          role: uploadRole,
          mimeType: file.type || 'image/png',
          dataUrl,
        };
        onUpdateState((prev) => ({
          ...prev,
          brief: {
            ...prev.brief,
            uploadedAssets: [...prev.brief.uploadedAssets, asset],
          },
          lastSavedAt: new Date().toISOString(),
        }));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removeAsset = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      brief: {
        ...prev.brief,
        uploadedAssets: prev.brief.uploadedAssets.filter((a) => a.id !== id),
      },
      lastSavedAt: new Date().toISOString(),
    }));
  };

  const handleExportCheckpoint = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dida-boza-studio-${state.brief.presetId}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportCheckpoint = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RecipeRunState;
        if (parsed && parsed.brief && typeof parsed.activePhase === 'number') {
          onUpdateState(() => parsed);
          setErrorMsg(null);
        } else {
          setErrorMsg('Neispravan format JSON checkpoint datoteke.');
        }
      } catch {
        setErrorMsg('Nije moguće pročitati odabranu JSON datoteku.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const runPhase2Analysis = async () => {
    if (!state.brief.brandName.trim() || !state.brief.websiteUrl.trim()) {
      setErrorMsg('Unesi naziv brenda i web-stranicu ili klikni "Učitaj Dida Boža brif".');
      return;
    }
    setErrorMsg(null);
    setLoadingPhase(2);
    const t0 = Date.now();

    if (state.generationMode === 'local_demo') {
      await new Promise((r) => setTimeout(r, 350));
      const simulated = simulatePhase2Analysis(state.brief);
      onUpdateState((prev) => ({
        ...prev,
        analysis: simulated,
        activePhase: 2,
        completedPhases: Array.from(new Set([...prev.completedPhases, 1, 2])) as PhaseId[],
        generationWaitSeconds: prev.generationWaitSeconds + 1,
        lastSavedAt: new Date().toISOString(),
      }));
      setLoadingPhase(null);
      return;
    }

    try {
      const resp = await fetch('/api/analyze-brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief: state.brief }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Greška pri analizi brenda.');

      const waitSec = Math.max(1, Math.round((Date.now() - t0) / 1000));
      onUpdateState((prev) => ({
        ...prev,
        modelUsed: data.modelUsed || prev.modelUsed,
        analysis: { ...data, sourceMode: 'live_ai' },
        activePhase: 2,
        completedPhases: Array.from(new Set([...prev.completedPhases, 1, 2])) as PhaseId[],
        generationWaitSeconds: prev.generationWaitSeconds + waitSec,
        lastSavedAt: new Date().toISOString(),
      }));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Možeš prebaciti na Lokalni demo generator u gornjoj alatnoj traci radnog prostora.`
          : 'Greška pri komunikaciji sa serverom.'
      );
    } finally {
      setLoadingPhase(null);
    }
  };

  const runPhase3Plan = async () => {
    if (!state.analysis) {
      setErrorMsg('Prvo dovrši Fazu 2 (Analiza brenda).');
      return;
    }
    setErrorMsg(null);
    setLoadingPhase(3);
    const t0 = Date.now();

    if (state.generationMode === 'local_demo') {
      await new Promise((r) => setTimeout(r, 350));
      const simulatedPlan = simulatePhase3Plan(state.brief, state.analysis);
      onUpdateState((prev) => ({
        ...prev,
        plan: simulatedPlan,
        activePhase: 3,
        completedPhases: Array.from(new Set([...prev.completedPhases, 1, 2, 3])) as PhaseId[],
        generationWaitSeconds: prev.generationWaitSeconds + 1,
        lastSavedAt: new Date().toISOString(),
      }));
      setLoadingPhase(null);
      return;
    }

    try {
      const resp = await fetch('/api/plan-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief: state.brief, analysis: state.analysis }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Greška pri izradi plana sadržaja.');

      const waitSec = Math.max(1, Math.round((Date.now() - t0) / 1000));
      onUpdateState((prev) => ({
        ...prev,
        modelUsed: data.modelUsed || prev.modelUsed,
        plan: { ...data, sourceMode: 'live_ai' },
        activePhase: 3,
        completedPhases: Array.from(new Set([...prev.completedPhases, 1, 2, 3])) as PhaseId[],
        generationWaitSeconds: prev.generationWaitSeconds + waitSec,
        lastSavedAt: new Date().toISOString(),
      }));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Možeš prebaciti na Lokalni demo generator.`
          : 'Greška pri planiranju sadržaja.'
      );
    } finally {
      setLoadingPhase(null);
    }
  };

  const runPhase4Produce = async () => {
    if (!state.plan || !state.analysis) {
      setErrorMsg('Prvo dovrši Fazu 3 (Plan 3 objave).');
      return;
    }
    setErrorMsg(null);
    setLoadingPhase(4);
    const t0 = Date.now();

    if (state.generationMode === 'local_demo') {
      await new Promise((r) => setTimeout(r, 400));
      const simulatedPosts = simulatePhase4Posts(state.brief, state.plan);
      onUpdateState((prev) => ({
        ...prev,
        finishedPosts: simulatedPosts,
        activePhase: 4,
        completedPhases: Array.from(new Set([...prev.completedPhases, 1, 2, 3, 4])) as PhaseId[],
        generationWaitSeconds: prev.generationWaitSeconds + 1,
        lastSavedAt: new Date().toISOString(),
      }));
      setSelectedPostTab(1);
      setSelectedSlideIdx(0);
      setLoadingPhase(null);
      return;
    }

    try {
      const resp = await fetch('/api/produce-posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief: state.brief,
          analysis: state.analysis,
          plan: state.plan,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Greška pri generiranju objava.');

      const waitSec = Math.max(1, Math.round((Date.now() - t0) / 1000));
      const uploadedProductImgs = state.brief.uploadedAssets
        .filter((a) => a.role === 'product' || a.role === 'reference')
        .map((a) => a.dataUrl);
      const isGymBeam =
        state.brief.presetId === 'gymbeam' ||
        state.brief.brandName.toLowerCase().includes('gymbeam');
      const fallbackPool = isGymBeam
        ? [
            '/images/gymbeam_post1_whey_ritual_1795615764818.jpg',
            '/images/gymbeam_carousel_cover_1795615764735.jpg',
            '/images/gymbeam_carousel_macros_1795615766143.jpg',
            '/images/gymbeam_story_workout_1795615766994.jpg',
          ]
        : READY_REFERENCE_IMAGES.map((r) => r.url);
      const imgPool = uploadedProductImgs.length > 0 ? uploadedProductImgs : fallbackPool;

      const postsWithImages = (data.posts || []).map((post: any, pIdx: number) => ({
        ...post,
        slides: (post.slides || []).map((slide: SlideSpec, sIdx: number) => ({
          ...slide,
          imageUrl: slide.imageUrl || imgPool[(pIdx + sIdx) % imgPool.length],
        })),
      }));

      onUpdateState((prev) => ({
        ...prev,
        modelUsed: data.modelUsed || prev.modelUsed,
        finishedPosts: postsWithImages,
        activePhase: 4,
        completedPhases: Array.from(new Set([...prev.completedPhases, 1, 2, 3, 4])) as PhaseId[],
        generationWaitSeconds: prev.generationWaitSeconds + waitSec,
        lastSavedAt: new Date().toISOString(),
      }));
      setSelectedPostTab(1);
      setSelectedSlideIdx(0);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Možeš prebaciti na Lokalni demo generator.`
          : 'Greška pri izradi objava.'
      );
    } finally {
      setLoadingPhase(null);
    }
  };

  const handleRefineCurrentPost = async () => {
    const targetPost = state.finishedPosts.find((p) => p.postNumber === selectedPostTab);
    if (!targetPost || !refineInstruction.trim()) return;

    setRefining(true);
    setErrorMsg(null);

    if (state.generationMode === 'local_demo') {
      await new Promise((r) => setTimeout(r, 250));
      const { updated, beforeSnippet, afterSnippet } = simulatePhase4Refine(
        targetPost,
        refineInstruction.trim()
      );
      onUpdateState((prev) => ({
        ...prev,
        finishedPosts: prev.finishedPosts.map((p) =>
          p.postNumber === selectedPostTab ? updated : p
        ),
        refinementLogs: [
          {
            id: `ref-${Date.now()}`,
            postNumber: selectedPostTab,
            instruction: refineInstruction.trim(),
            beforeSnippet,
            afterSnippet,
            timestamp: new Date().toISOString(),
          },
          ...prev.refinementLogs,
        ],
        lastSavedAt: new Date().toISOString(),
      }));
      setRefineInstruction('');
      setRefining(false);
      return;
    }

    try {
      const resp = await fetch('/api/refine-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief: state.brief,
          post: targetPost,
          instruction: refineInstruction.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Greška pri doradi objave.');

      const beforeHook = targetPost.hook;
      const mergedSlides: SlideSpec[] = (data.slides || targetPost.slides).map(
        (s: SlideSpec, i: number) => ({
          ...s,
          imageUrl: targetPost.slides[i]?.imageUrl,
        })
      );

      onUpdateState((prev) => ({
        ...prev,
        finishedPosts: prev.finishedPosts.map((p) =>
          p.postNumber === selectedPostTab
            ? {
                ...p,
                hook: data.hook ?? p.hook,
                caption: data.caption ?? p.caption,
                cta: data.cta ?? p.cta,
                hashtags: data.hashtags ?? p.hashtags,
                altText: data.altText ?? p.altText,
                humanNotes: data.changeSummary || refineInstruction.trim(),
                slides: mergedSlides,
              }
            : p
        ),
        refinementLogs: [
          {
            id: `ref-${Date.now()}`,
            postNumber: selectedPostTab,
            instruction: refineInstruction.trim(),
            beforeSnippet: beforeHook,
            afterSnippet: data.hook || targetPost.hook,
            timestamp: new Date().toISOString(),
          },
          ...prev.refinementLogs,
        ],
        lastSavedAt: new Date().toISOString(),
      }));
      setRefineInstruction('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Dorada nije uspjela.');
    } finally {
      setRefining(false);
    }
  };

  const activePost = state.finishedPosts.find((p) => p.postNumber === selectedPostTab);
  const activeSlide = activePost?.slides[selectedSlideIdx] || activePost?.slides[0];

  const updateActivePostField = (patch: Partial<NonNullable<typeof activePost>>) => {
    if (!activePost) return;
    onUpdateState((prev) => ({
      ...prev,
      finishedPosts: prev.finishedPosts.map((p) =>
        p.postNumber === activePost.postNumber ? { ...p, ...patch } : p
      ),
      lastSavedAt: new Date().toISOString(),
    }));
  };

  const updateActiveSlideField = (patch: Partial<SlideSpec>) => {
    if (!activePost || !activeSlide) return;
    onUpdateState((prev) => ({
      ...prev,
      finishedPosts: prev.finishedPosts.map((p) =>
        p.postNumber === activePost.postNumber
          ? {
              ...p,
              slides: p.slides.map((s, idx) => (idx === selectedSlideIdx ? { ...s, ...patch } : s)),
            }
          : p
      ),
      lastSavedAt: new Date().toISOString(),
    }));
  };

  return (
    <div className="mx-auto flex max-w-[1360px] flex-col gap-8 lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 space-y-5 lg:w-[272px]">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs font-semibold text-stone-500">Odabir studija / brenda</p>
          <div className="mt-2.5 flex flex-col gap-1">
            <button
              type="button"
              onClick={() => onSelectPreset('didaboza')}
              className={`rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap truncate ${
                state.brief.presetId === 'didaboza'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              Dida Boža (@didaboza)
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset('gymbeam')}
              className={`rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap truncate ${
                state.brief.presetId === 'gymbeam'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              GymBeam Hrvatska (@gymbeamhr)
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset('custom')}
              className={`rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap truncate ${
                state.brief.presetId === 'custom'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              Novi vlastiti brend
            </button>
          </div>
        </div>

        <nav aria-label="Faze recepta" className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs font-semibold text-stone-500">Faze procesa</p>
          <div className="mt-3 space-y-1">
            {PHASE_META.map((phase) => {
              const isActive = state.activePhase === phase.id;
              const isDone = state.completedPhases.includes(phase.id);
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      activePhase: phase.id,
                    }))
                  }
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${
                    isActive
                      ? 'bg-[#F3EFE7] font-semibold text-stone-950'
                      : 'text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <span className="truncate">
                    <span className="mr-2 font-mono tabular-nums text-stone-400">{phase.num}</span>
                    {phase.label}
                  </span>
                  {isDone && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3F6212]" aria-label="Dovršeno" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-3">
          <div>
            <p className="text-xs font-semibold text-stone-500">Spremanje i nastavak faze</p>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              Stanje se čuva u pregledniku (<span className="font-mono">localStorage</span>). Preuzmi JSON ili resetiraj sesiju.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleExportCheckpoint}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Spremi</span>
            </button>
            <button
              type="button"
              onClick={() => checkpointInputRef.current?.click()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Učitaj</span>
            </button>
            <input
              ref={checkpointInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportCheckpoint}
              className="hidden"
            />
          </div>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Resetiraj na početak</span>
          </button>
        </div>
      </aside>

      {/* Main Bento Editorial Viewport */}
      <div className="min-w-0 flex-1 space-y-6">
        {/* Workspace Mode Switcher + Phase Input -> Process -> Output Bento */}
        <section className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">
          <div className="flex flex-col gap-4 border-b border-stone-100 pb-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-mono text-xs text-[#9A3412]">
                Faza {currentPhaseInfo.num} · {state.brief.brandName || 'Novi brend'}
              </p>
              <h1 className="font-editorial mt-1 text-2xl font-semibold tracking-tight text-stone-900">
                {currentPhaseInfo.label}
              </h1>
            </div>

            <div className="flex flex-col items-start gap-1.5 md:items-end">
              <div className="flex items-center gap-1 rounded-lg bg-[#F3EFE7] p-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      generationMode: 'local_demo' as GenerationMode,
                    }))
                  }
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    state.generationMode === 'local_demo'
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Lokalni Dida Boža Demo
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      generationMode: 'live_ai' as GenerationMode,
                    }))
                  }
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    state.generationMode === 'live_ai'
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Gemini AI (Server)
                </button>
              </div>
              <p className="text-[11px] text-stone-500">
                {state.generationMode === 'local_demo'
                  ? 'Trenutni offline simulator po fazama — radi bez API ključa'
                  : 'Poziva server-side /api/* rute putem GEMINI_API_KEY okruženja'}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 text-xs sm:grid-cols-3">
            <div className="rounded-lg bg-[#FAF8F4] p-3">
              <span className="block font-semibold text-stone-500">Ulaz</span>
              <span className="mt-1 block text-stone-800">{currentPhaseInfo.input}</span>
            </div>
            <div className="rounded-lg bg-[#FAF8F4] p-3">
              <span className="block font-semibold text-stone-500">Obrada</span>
              <span className="mt-1 block text-stone-800">{currentPhaseInfo.process}</span>
            </div>
            <div className="rounded-lg bg-[#FAF8F4] p-3">
              <span className="block font-semibold text-stone-500">Međurezultat za dalje</span>
              <span className="mt-1 block text-stone-800">{currentPhaseInfo.output}</span>
            </div>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="font-semibold underline whitespace-nowrap"
            >
              Zatvori
            </button>
          </div>
        )}

        {/* PHASE 1: BRIF I ULAZI */}
        {state.activePhase === 1 && (
          <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-6">
            <div className="flex flex-col gap-3 border-b border-stone-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-stone-900">
                  Podaci za kreativni brif
                </h2>
                <p className="text-xs text-stone-500">
                  Popuni vlastiti brif ili jednim klikom učitaj provjereni Dida Boža predložak.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLoadDidaBozaBrief}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-stone-900 transition-colors hover:bg-[#F3EFE7] whitespace-nowrap shrink-0"
              >
                <span>Učitaj Dida Boža brif</span>
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700">Naziv brenda</label>
                <input
                  type="text"
                  value={state.brief.brandName}
                  onChange={(e) => updateBrief({ brandName: e.target.value })}
                  placeholder="npr. Dida Boža"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">Instagram profil</label>
                <input
                  type="text"
                  value={state.brief.instagramHandle}
                  onChange={(e) => updateBrief({ instagramHandle: e.target.value })}
                  placeholder="npr. @didaboza"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">Web / Webshop link</label>
                <input
                  type="url"
                  value={state.brief.websiteUrl}
                  onChange={(e) => updateBrief({ websiteUrl: e.target.value })}
                  placeholder="https://didaboza.hr"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">Jezik objava</label>
                <select
                  value={state.brief.language}
                  onChange={(e) => updateBrief({ language: e.target.value as 'hr' | 'en' })}
                  className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                >
                  <option value="hr">Hrvatski</option>
                  <option value="en">Engleski</option>
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700">Proizvodi u fokusu</label>
                <textarea
                  rows={3}
                  value={state.brief.productsToPromote}
                  onChange={(e) => updateBrief({ productsToPromote: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">Ciljana publika</label>
                <textarea
                  rows={3}
                  value={state.brief.targetAudience}
                  onChange={(e) => updateBrief({ targetAudience: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">Cilj kampanje</label>
                <textarea
                  rows={2}
                  value={state.brief.campaignGoals}
                  onChange={(e) => updateBrief({ campaignGoals: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">Ton i vizualna inspiracija</label>
                <textarea
                  rows={2}
                  value={state.brief.inspirationNotes}
                  onChange={(e) => updateBrief({ inspirationNotes: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>
            </div>

            {/* Ready Reference Gallery + Local Upload */}
            <div className="border-t border-stone-100 pt-5 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-stone-900">
                    Slike proizvoda i vizualne reference
                  </h3>
                  <p className="text-xs text-stone-500">
                    Odaberi gotove mediteranske fotografije ili učitaj vlastite lokalne slike.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={uploadRole}
                    onChange={(e) => setUploadRole(e.target.value as UploadedAsset['role'])}
                    className="rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-700"
                  >
                    <option value="product">Slika proizvoda</option>
                    <option value="logo">Logotip</option>
                    <option value="reference">Referenca stila</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => assetInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>Učitaj sliku</span>
                  </button>
                  <input
                    ref={assetInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleAssetUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Ready Dida Boža Reference Picker */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {READY_REFERENCE_IMAGES.map((refImg) => {
                  const selected = state.brief.uploadedAssets.some((a) => a.id === refImg.id);
                  return (
                    <button
                      key={refImg.id}
                      type="button"
                      onClick={() => toggleReadyReference(refImg)}
                      className={`group overflow-hidden rounded-lg border text-left transition-colors ${
                        selected
                          ? 'border-[#3F6212] bg-[#FAF8F4]'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                        <img
                          src={refImg.url}
                          alt={refImg.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="truncate text-xs font-semibold text-stone-900">{refImg.name}</p>
                        <p className="mt-0.5 text-[11px] text-stone-500">
                          {selected ? 'Odabrano za studio' : 'Klikni za odabir'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {state.brief.uploadedAssets.filter((a) => !a.id.startsWith('ref-')).length > 0 && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {state.brief.uploadedAssets
                    .filter((a) => !a.id.startsWith('ref-'))
                    .map((asset) => (
                      <div
                        key={asset.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 p-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={asset.dataUrl}
                            alt={asset.name}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 rounded object-cover border border-stone-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-stone-900">{asset.name}</p>
                            <p className="text-[11px] text-stone-500">{asset.role}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAsset(asset.id)}
                          className="p-1.5 text-stone-400 hover:text-red-700"
                          aria-label={`Ukloni ${asset.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-5">
              <p className="text-xs text-stone-500">
                Aktivni način: <span className="font-semibold text-stone-800">{state.generationMode === 'local_demo' ? 'Lokalni demo simulator' : 'Live Gemini AI'}</span>
              </p>
              <button
                type="button"
                onClick={runPhase2Analysis}
                disabled={loadingPhase !== null}
                className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#7C2D12] disabled:opacity-60 whitespace-nowrap"
              >
                {loadingPhase === 2 ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Obrada Faze 2...</span>
                  </>
                ) : (
                  <>
                    <span>Analiziraj brend (Faza 2)</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* PHASE 2: ANALIZA BRENDA (BENTO + EDITABLE) */}
        {state.activePhase === 2 && (
          <section className="space-y-6">
            {!state.analysis ? (
              <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
                <h2 className="font-editorial text-lg font-semibold text-stone-900">
                  Analiza brenda još nije pokrenuta
                </h2>
                <p className="mt-1 text-xs text-stone-600">
                  Ispuni brif u Fazi 1 i pokreni analizu tona, publike i provjerenih činjenica.
                </p>
                <button
                  type="button"
                  onClick={runPhase2Analysis}
                  disabled={loadingPhase !== null}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7C2D12]"
                >
                  {loadingPhase === 2 ? 'Analiza...' : 'Pokreni Fazu 2'}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Bento Row 1 */}
                <div className="grid gap-5 md:grid-cols-12">
                  <div className="rounded-xl border border-stone-200 bg-white p-5 md:col-span-7">
                    <label className="block text-xs font-semibold text-stone-500">Sažetak brenda</label>
                    <textarea
                      rows={3}
                      value={state.analysis.brandSummary}
                      onChange={(e) =>
                        onUpdateState((prev) =>
                          prev.analysis
                            ? { ...prev, analysis: { ...prev.analysis, brandSummary: e.target.value } }
                            : prev
                        )
                      }
                      className="mt-2 w-full rounded-lg border border-stone-200 p-3 text-sm leading-relaxed text-stone-800 focus:border-stone-900 focus:outline-none"
                    />
                    <label className="mt-4 block text-xs font-semibold text-stone-500">Ton komunikacije</label>
                    <textarea
                      rows={2}
                      value={state.analysis.toneOfVoice}
                      onChange={(e) =>
                        onUpdateState((prev) =>
                          prev.analysis
                            ? { ...prev, analysis: { ...prev.analysis, toneOfVoice: e.target.value } }
                            : prev
                        )
                      }
                      className="mt-1.5 w-full rounded-lg border border-stone-200 p-3 text-sm text-stone-800 focus:border-stone-900 focus:outline-none"
                    />
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-white p-5 md:col-span-5">
                    <label className="block text-xs font-semibold text-stone-500">Publika i navike</label>
                    <textarea
                      rows={3}
                      value={state.analysis.audienceProfile}
                      onChange={(e) =>
                        onUpdateState((prev) =>
                          prev.analysis
                            ? { ...prev, analysis: { ...prev.analysis, audienceProfile: e.target.value } }
                            : prev
                        )
                      }
                      className="mt-2 w-full rounded-lg border border-stone-200 p-3 text-xs leading-relaxed text-stone-800 focus:border-stone-900 focus:outline-none"
                    />
                    <p className="mt-4 text-xs font-semibold text-stone-500">Paleta boja</p>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      {state.analysis.colorPalette.map((swatch, i) => (
                        <div key={i} className="flex items-center gap-2.5 rounded-lg border border-stone-200 p-2">
                          <span
                            className="h-6 w-6 shrink-0 rounded border border-stone-200"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold text-stone-900">{swatch.name}</p>
                            <p className="font-mono text-[10px] text-stone-500 tabular-nums">{swatch.hex}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bento Row 2: Editable Verified Facts vs Assumptions vs Unavailable */}
                <div className="grid gap-5 md:grid-cols-3">
                  <div className="rounded-xl border border-stone-200 bg-white p-5">
                    <h3 className="text-xs font-semibold text-[#3F6212]">
                      Provjerene činjenice (moguće uređivanje)
                    </h3>
                    <textarea
                      rows={6}
                      value={state.analysis.verifiedFacts.join('\n')}
                      onChange={(e) =>
                        onUpdateState((prev) =>
                          prev.analysis
                            ? {
                                ...prev,
                                analysis: {
                                  ...prev.analysis,
                                  verifiedFacts: e.target.value.split('\n').filter(Boolean),
                                },
                              }
                            : prev
                        )
                      }
                      className="mt-2.5 w-full rounded-lg border border-stone-200 p-2.5 text-xs leading-relaxed text-stone-800 focus:border-stone-900 focus:outline-none"
                    />
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-white p-5">
                    <h3 className="text-xs font-semibold text-[#9A3412]">
                      Pretpostavke / napomene (moguće uređivanje)
                    </h3>
                    <textarea
                      rows={6}
                      value={state.analysis.assumptions.join('\n')}
                      onChange={(e) =>
                        onUpdateState((prev) =>
                          prev.analysis
                            ? {
                                ...prev,
                                analysis: {
                                  ...prev.analysis,
                                  assumptions: e.target.value.split('\n').filter(Boolean),
                                },
                              }
                            : prev
                        )
                      }
                      className="mt-2.5 w-full rounded-lg border border-stone-200 p-2.5 text-xs leading-relaxed text-stone-800 focus:border-stone-900 focus:outline-none"
                    />
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-white p-5">
                    <h3 className="text-xs font-semibold text-stone-500">Nedostupni izvori i poveznice</h3>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-stone-600">
                      {state.analysis.unavailableSources.map((src, idx) => (
                        <li key={idx}>• {src}</li>
                      ))}
                    </ul>
                    <div className="mt-4 border-t border-stone-100 pt-3 space-y-1.5 text-xs">
                      {state.analysis.keySources.map((src, i) => (
                        <a
                          key={i}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-stone-700 underline decoration-stone-300 underline-offset-4 hover:text-[#9A3412]"
                        >
                          <span className="truncate">{src.title}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-5">
                  <button
                    type="button"
                    onClick={runPhase2Analysis}
                    disabled={loadingPhase !== null}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingPhase === 2 ? 'animate-spin' : ''}`} />
                    <span>Ponovno analiziraj</span>
                  </button>
                  <button
                    type="button"
                    onClick={runPhase3Plan}
                    disabled={loadingPhase !== null}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7C2D12] disabled:opacity-60"
                  >
                    {loadingPhase === 3 ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Generiranje plana...</span>
                      </>
                    ) : (
                      <>
                        <span>Generiraj plan za 3 objave (Faza 3)</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* PHASE 3: PLAN 3 OBJAVE */}
        {state.activePhase === 3 && (
          <section className="space-y-6">
            {!state.plan ? (
              <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
                <h2 className="font-editorial text-lg font-semibold text-stone-900">
                  Plan 3 objave još nije generiran
                </h2>
                <p className="mt-1 text-xs text-stone-600">
                  Generiraj plan na temelju uređenog dosjea iz Faze 2.
                </p>
                <button
                  type="button"
                  onClick={runPhase3Plan}
                  disabled={loadingPhase !== null || !state.analysis}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7C2D12] disabled:opacity-50"
                >
                  {loadingPhase === 3 ? 'Generiranje...' : 'Pokreni Fazu 3'}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <label className="block text-xs font-semibold text-stone-500">Sažetak strategije (3 objave)</label>
                  <textarea
                    rows={2}
                    value={state.plan.strategySummary}
                    onChange={(e) =>
                      onUpdateState((prev) =>
                        prev.plan
                          ? { ...prev, plan: { ...prev.plan, strategySummary: e.target.value } }
                          : prev
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-stone-200 p-3 text-sm text-stone-800 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                {/* 3-Column Bento Grid for Posts 1, 2, 3 */}
                <div className="grid gap-5 lg:grid-cols-3">
                  {state.plan.posts.map((post, idx) => (
                    <div
                      key={post.postNumber}
                      className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[#9A3412]">
                            Objava {post.postNumber}
                          </span>
                          <select
                            value={post.format}
                            onChange={(e) => {
                              const fmt = e.target.value as PostFormat;
                              const count = fmt.includes('Karusel') ? 4 : fmt.includes('Story') ? 3 : 1;
                              onUpdateState((prev) =>
                                prev.plan
                                  ? {
                                      ...prev,
                                      plan: {
                                        ...prev.plan,
                                        posts: prev.plan.posts.map((item, i) =>
                                          i === idx ? { ...item, format: fmt, slideCount: count } : item
                                        ),
                                      },
                                    }
                                  : prev
                              );
                            }}
                            className="rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs font-medium text-stone-800"
                          >
                            <option value="Slika (4:5)">Slika (4:5)</option>
                            <option value="Karusel (4 slajda)">Karusel (4 slajda)</option>
                            <option value="Story niz (3 kadra)">Story niz (3 kadra)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-stone-500">Naslov</label>
                          <input
                            type="text"
                            value={post.title}
                            onChange={(e) =>
                              onUpdateState((prev) =>
                                prev.plan
                                  ? {
                                      ...prev,
                                      plan: {
                                        ...prev.plan,
                                        posts: prev.plan.posts.map((item, i) =>
                                          i === idx ? { ...item, title: e.target.value } : item
                                        ),
                                      },
                                    }
                                  : prev
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-stone-200 px-2.5 py-1.5 text-sm font-semibold text-stone-900"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-stone-500">Cilj</label>
                          <input
                            type="text"
                            value={post.goal}
                            onChange={(e) =>
                              onUpdateState((prev) =>
                                prev.plan
                                  ? {
                                      ...prev,
                                      plan: {
                                        ...prev.plan,
                                        posts: prev.plan.posts.map((item, i) =>
                                          i === idx ? { ...item, goal: e.target.value } : item
                                        ),
                                      },
                                    }
                                  : prev
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-800"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-stone-500">Koncept</label>
                          <textarea
                            rows={3}
                            value={post.concept}
                            onChange={(e) =>
                              onUpdateState((prev) =>
                                prev.plan
                                  ? {
                                      ...prev,
                                      plan: {
                                        ...prev.plan,
                                        posts: prev.plan.posts.map((item, i) =>
                                          i === idx ? { ...item, concept: e.target.value } : item
                                        ),
                                      },
                                    }
                                  : prev
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-stone-200 p-2 text-xs leading-relaxed text-stone-700"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-stone-500">Zašto odgovara brendu</label>
                          <textarea
                            rows={2}
                            value={post.brandFitRationale}
                            onChange={(e) =>
                              onUpdateState((prev) =>
                                prev.plan
                                  ? {
                                      ...prev,
                                      plan: {
                                        ...prev.plan,
                                        posts: prev.plan.posts.map((item, i) =>
                                          i === idx
                                            ? { ...item, brandFitRationale: e.target.value }
                                            : item
                                        ),
                                      },
                                    }
                                  : prev
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-stone-200 p-2 text-xs leading-relaxed text-stone-700"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-5">
                  <button
                    type="button"
                    onClick={runPhase3Plan}
                    disabled={loadingPhase !== null}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingPhase === 3 ? 'animate-spin' : ''}`} />
                    <span>Regeneriraj plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={runPhase4Produce}
                    disabled={loadingPhase !== null}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7C2D12] disabled:opacity-60"
                  >
                    {loadingPhase === 4 ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Izrada 3 objave...</span>
                      </>
                    ) : (
                      <>
                        <span>Izradi 3 gotove objave (Faza 4)</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* PHASE 4: IZRADA I DORADA OBJAVA */}
        {state.activePhase === 4 && (
          <section className="space-y-6">
            {state.finishedPosts.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
                <h2 className="font-editorial text-lg font-semibold text-stone-900">
                  Objave još nisu generirane
                </h2>
                <p className="mt-1 text-xs text-stone-600">
                  Pokreni izradu 3 objave na temelju plana iz Faze 3.
                </p>
                <button
                  type="button"
                  onClick={runPhase4Produce}
                  disabled={loadingPhase !== null || !state.plan}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7C2D12] disabled:opacity-50"
                >
                  {loadingPhase === 4 ? 'Izrada...' : 'Izradi 3 objave'}
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-stone-200 bg-white p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
                  <div className="flex items-center gap-1 rounded-lg bg-[#F3EFE7] p-1">
                    {state.finishedPosts.map((p) => (
                      <button
                        key={p.postNumber}
                        type="button"
                        onClick={() => {
                          setSelectedPostTab(p.postNumber);
                          setSelectedSlideIdx(0);
                        }}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          selectedPostTab === p.postNumber
                            ? 'bg-white text-stone-900 shadow-sm'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Objava {p.postNumber} · {p.format.split(' ')[0]}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((prev) => ({
                        ...prev,
                        activePhase: 5,
                        completedPhases: Array.from(new Set([...prev.completedPhases, 1, 2, 3, 4])) as PhaseId[],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 whitespace-nowrap"
                  >
                    <span>Nastavi na izvoz (Faza 5)</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {activePost && activeSlide && (
                  <div className="grid gap-8 lg:grid-cols-12">
                    {/* Canvas Preview + Ordered Slides */}
                    <div className="space-y-4 lg:col-span-5">
                      {activePost.slides.length > 1 && (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          {activePost.slides.map((s, idx) => (
                            <button
                              key={s.slideNumber}
                              type="button"
                              onClick={() => setSelectedSlideIdx(idx)}
                              className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                                selectedSlideIdx === idx
                                  ? 'border-[#9A3412] bg-[#FAF8F4] text-[#9A3412]'
                                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                              }`}
                            >
                              Slajd {s.slideNumber}
                            </button>
                          ))}
                        </div>
                      )}

                      <SlidePreviewCard
                        slide={activeSlide}
                        brandName={state.brief.brandName}
                        instagramHandle={state.brief.instagramHandle}
                        uploadedAssets={state.brief.uploadedAssets}
                        postNumber={activePost.postNumber}
                        showInstagramFrame={true}
                      />

                      <div className="space-y-3 border-t border-stone-100 pt-4">
                        <p className="text-xs font-semibold text-stone-700">
                          Uredi sloj slajda {activeSlide.slideNumber} (uživo na PNG)
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <input
                            type="text"
                            value={activeSlide.kicker}
                            onChange={(e) => updateActiveSlideField({ kicker: e.target.value })}
                            placeholder="Kicker"
                            className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-900"
                          />
                          <input
                            type="text"
                            value={activeSlide.ctaBadge}
                            onChange={(e) => updateActiveSlideField({ ctaBadge: e.target.value })}
                            placeholder="CTA natpis"
                            className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-900"
                          />
                        </div>
                        <input
                          type="text"
                          value={activeSlide.headline}
                          onChange={(e) => updateActiveSlideField({ headline: e.target.value })}
                          placeholder="Naslov na slici"
                          className="w-full rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-900"
                        />
                        <input
                          type="text"
                          value={activeSlide.subheadline}
                          onChange={(e) => updateActiveSlideField({ subheadline: e.target.value })}
                          placeholder="Podnaslov na slici"
                          className="w-full rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-700"
                        />
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <label className="flex items-center gap-1.5 text-stone-600">
                            <span>Naglasak:</span>
                            <input
                              type="color"
                              value={activeSlide.accentHex}
                              onChange={(e) => updateActiveSlideField({ accentHex: e.target.value })}
                              className="h-6 w-8 cursor-pointer rounded border border-stone-200"
                            />
                          </label>
                          <select
                            value={activeSlide.layoutVariant}
                            onChange={(e) =>
                              updateActiveSlideField({
                                layoutVariant: e.target.value as SlideSpec['layoutVariant'],
                              })
                            }
                            className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs text-stone-700"
                          >
                            <option value="editorial-bottom">Donji scrim</option>
                            <option value="split-top">Gornji fokus</option>
                            <option value="minimal-center">Centrirano</option>
                            <option value="story-frame">Story 9:16</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Copy & Refinement */}
                    <div className="space-y-4 lg:col-span-7">
                      <div>
                        <label className="block text-xs font-semibold text-stone-500">Hook</label>
                        <input
                          type="text"
                          value={activePost.hook}
                          onChange={(e) => updateActivePostField({ hook: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm font-semibold text-stone-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-500">Tekst objave (Caption)</label>
                        <textarea
                          rows={6}
                          value={activePost.caption}
                          onChange={(e) => updateActivePostField({ caption: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-stone-200 p-3 text-sm leading-relaxed text-stone-800"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-stone-500">Poziv na akciju (CTA)</label>
                          <input
                            type="text"
                            value={activePost.cta}
                            onChange={(e) => updateActivePostField({ cta: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-500">Hashtagovi</label>
                          <input
                            type="text"
                            value={activePost.hashtags.join(' ')}
                            onChange={(e) =>
                              updateActivePostField({
                                hashtags: e.target.value.split(/\s+/).filter(Boolean),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 font-mono text-xs text-stone-700"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-500">Prompt za vizual</label>
                        <p className="mt-1 rounded-lg bg-[#FAF8F4] p-2.5 font-mono text-[11px] text-stone-600">
                          {activeSlide.visualPrompt}
                        </p>
                      </div>

                      <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-4 space-y-3">
                        <h3 className="text-xs font-semibold text-stone-900">
                          Doradi / regeneriraj ovu objavu
                        </h3>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            type="text"
                            value={refineInstruction}
                            onChange={(e) => setRefineInstruction(e.target.value)}
                            placeholder="npr. Skrati uvod, naglasi ekološko voće ili pojačaj CTA za spremanje..."
                            className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleRefineCurrentPost}
                            disabled={refining || !refineInstruction.trim()}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                          >
                            {refining ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Wand2 className="h-3.5 w-3.5" />
                            )}
                            <span>Doradi</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* PHASE 5: RECEPT I IZVOZ */}
        {state.activePhase === 5 && (
          <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-6">
            <div>
              <h2 className="font-editorial text-lg font-semibold text-stone-900">
                Završna provjera i izvoz paketa
              </h2>
              <p className="mt-1 text-xs text-stone-600">
                Potvrdi dosljednost identiteta Dida Boža brenda i preuzmi kompletan ZIP ili PDF paket.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  key: 'brandConsistency' as const,
                  title: 'Dosljednost boja, mediteranskog tona i pakiranja',
                  desc: 'Topla paleta i autentični prikazi bez neonskih efekata.',
                },
                {
                  key: 'verifiedFactsOnly' as const,
                  title: 'Samo provjerene činjenice bez izmišljenih cijena',
                  desc: 'Svi opisi proizvoda odgovaraju stvarnom katalogu.',
                },
                {
                  key: 'visualLegibility' as const,
                  title: 'Čitljivi vizuali i poredani slajdovi karusela/Storyja',
                  desc: 'Svi kadrovi su jasni i spremni za izvoz kao PNG.',
                },
                {
                  key: 'repeatablePromptsReady' as const,
                  title: 'Ponovljivi recept, JSON i upute spremni',
                  desc: 'Promptovi, struktura faza i .env.example su dokumentirani.',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-stone-200 p-4 hover:bg-[#FAF8F4]"
                >
                  <input
                    type="checkbox"
                    checked={state.qualityChecks[item.key]}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        completedPhases: Array.from(new Set([...prev.completedPhases, 5])) as PhaseId[],
                        qualityChecks: {
                          ...prev.qualityChecks,
                          [item.key]: e.target.checked,
                        },
                      }))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#9A3412] focus:ring-[#9A3412]"
                  />
                  <div>
                    <p className="text-xs font-semibold text-stone-900">{item.title}</p>
                    <p className="mt-0.5 text-xs text-stone-500">{item.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            <div className="grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-600">
                  Aktivno vrijeme rada (minute)
                </label>
                <input
                  type="number"
                  min={0}
                  value={state.activeWorkMinutes}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      activeWorkMinutes: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="mt-1 w-40 rounded-lg border border-stone-200 px-3 py-2 font-mono text-sm text-stone-900 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600">
                  Čekanje na AI generiranje (sekunde)
                </label>
                <input
                  type="number"
                  min={0}
                  value={state.generationWaitSeconds}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      generationWaitSeconds: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="mt-1 w-40 rounded-lg border border-stone-200 px-3 py-2 font-mono text-sm text-stone-900 tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-stone-100 pt-5">
              <button
                type="button"
                onClick={onExportZip}
                disabled={exportingZip || state.finishedPosts.length === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-[#9A3412] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7C2D12] disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                <span>{exportingZip ? 'Pakiranje ZIP-a...' : 'Preuzmi kompletan ZIP paket'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('recipe')}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <span>Otvori recept i JSON izvoz</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('pdf_report')}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <span>Otvori 1–2 str. PDF osvrt</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('deliverables')}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <span>Pregledaj sve 3 objave</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
