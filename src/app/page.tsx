"use client";

import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import {
  CUSTOM_EMPTY_PRESET,
  DIDABOZA_PRESET,
  GYMBEAM_PRESET,
} from "@/data/presets";
import { MainView, RecipeRunState } from "@/types";
import { WorkspaceView } from "@/components/WorkspaceView";
import { DeliverablesView } from "@/components/DeliverablesView";
import { RecipeView } from "@/components/RecipeView";
import { PdfReportView } from "@/components/PdfReportView";
import { exportSubmissionZip } from "@/utils/exportPackage";

const STORAGE_KEY = "didaboza_content_studio_v1";

function migrateImageUrls(state: RecipeRunState): RecipeRunState {
  const fixPath = (url?: string) =>
    url ? url.replace("/src/assets/images/", "/images/") : url;

  return {
    ...state,
    brief: {
      ...state.brief,
      uploadedAssets: (state.brief.uploadedAssets || []).map((a) => ({
        ...a,
        dataUrl: fixPath(a.dataUrl) || a.dataUrl,
      })),
    },
    finishedPosts: (state.finishedPosts || []).map((p) => ({
      ...p,
      slides: (p.slides || []).map((s) => ({
        ...s,
        imageUrl: fixPath(s.imageUrl),
      })),
    })),
  };
}

export default function HomePage() {
  const [state, setState] = useState<RecipeRunState>(DIDABOZA_PRESET);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<MainView>("workspace");
  const [exportingZip, setExportingZip] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RecipeRunState;
        if (parsed && parsed.brief && typeof parsed.activePhase === "number") {
          setState(migrateImageUrls(parsed));
        }
      }
    } catch {
      // ignore corrupted localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state, hydrated]);

  const handleSelectPreset = (preset: "didaboza" | "gymbeam" | "custom") => {
    if (preset === "didaboza") {
      setState(DIDABOZA_PRESET);
    } else if (preset === "gymbeam") {
      setState(GYMBEAM_PRESET);
    } else {
      setState({
        ...CUSTOM_EMPTY_PRESET,
        lastSavedAt: new Date().toISOString(),
      });
    }
  };

  const handleResetAll = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState({
      ...CUSTOM_EMPTY_PRESET,
      lastSavedAt: new Date().toISOString(),
    });
    setStatusNotice("Sesija je resetirana na prazan početak (Faza 1).");
  };

  const handleExportZip = async () => {
    if (state.finishedPosts.length === 0) {
      setStatusNotice(
        "Prvo dovrši izradu 3 objave u Fazi 4 kako bi se ZIP paket mogao izvesti.",
      );
      return;
    }
    setExportingZip(true);
    setStatusNotice(null);
    try {
      await exportSubmissionZip(state);
      setStatusNotice(
        "ZIP paket je preuzet (PNG slajdovi, tekstovi objava, recept i JSON checkpoint).",
      );
    } catch {
      setStatusNotice("Izvoz ZIP paketa nije uspio. Pokušajte ponovno.");
    } finally {
      setExportingZip(false);
    }
  };

  const navItems: Array<{ id: MainView; label: string }> = [
    { id: "workspace", label: "Radni prostor" },
    { id: "deliverables", label: "Tri objave" },
    { id: "recipe", label: "Recept i izvoz" },
    { id: "pdf_report", label: "PDF Osvrt" },
  ];

  const currentNavItem =
    navItems.find((item) => item.id === activeView) ?? navItems[0];

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-stone-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-30 border-b border-stone-200 bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-340 flex-wrap items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single text brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveView("workspace")}
            className="font-editorial text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#9A3412]"
          >
            AI Content Studio
          </button>

          {/* Zone 2: 4 concise single-line text navigation links */}
          <div className="relative">
            {/* Mobilno dugme za otvaranje menija */}
            <div className="flex items-center justify-end md:hidden">
              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-expanded={mobileNavOpen}
                aria-label="Otvori navigaciju"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-900 shadow-xs hover:bg-stone-50"
              >
                <span className="max-w-35 truncate">
                  {currentNavItem?.label}
                </span>
                {mobileNavOpen ? (
                  <X className="h-4 w-4 text-stone-700" />
                ) : (
                  <Menu className="h-4 w-4 text-stone-700" />
                )}
              </button>
            </div>

            {/* Padajući meni na mobilnom kada je dugme otvoreno */}
            {mobileNavOpen && (
              <nav
                aria-label="Mobilna navigacija"
                className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-stone-200 bg-white p-1.5 shadow-lg md:hidden"
              >
                {navItems.map((item) => {
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveView(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#9A3412]/10 text-[#9A3412]"
                          : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                      }`}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Desktop navigacija */}
            <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
              {navItems.map((item) => {
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveView(item.id)}
                    className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "border-[#9A3412] text-stone-900"
                        : "border-transparent text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportZip}
              disabled={exportingZip || state.finishedPosts.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{exportingZip ? "Pakiranje..." : "Preuzmi ZIP"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 sm:px-6">
        {statusNotice && (
          <div className="no-print mx-auto mb-6 flex max-w-340 items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs text-stone-700">
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="font-semibold text-stone-900 underline whitespace-nowrap"
            >
              U redu
            </button>
          </div>
        )}

        {activeView === "workspace" && (
          <WorkspaceView
            state={state}
            onUpdateState={setState}
            onSelectPreset={handleSelectPreset}
            onResetAll={handleResetAll}
            onNavigateView={setActiveView}
            onExportZip={handleExportZip}
            exportingZip={exportingZip}
          />
        )}

        {activeView === "deliverables" && (
          <DeliverablesView
            state={state}
            onJumpToWorkspace={() => setActiveView("workspace")}
          />
        )}

        {activeView === "recipe" && <RecipeView state={state} />}

        {activeView === "pdf_report" && <PdfReportView state={state} />}
      </main>
    </div>
  );
}
