"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getThemeBySlug, ProblemStatement } from "@/data/themes";
import { getPosterByPsId, PosterInfo } from "@/lib/posters";

const THEME_PAGE_BACKGROUNDS: Record<number, string> = {
  2: "linear-gradient(135deg, #0b3b26 0%, #051c13 42%, #030712 85%, #030712 100%)",
  3: "linear-gradient(135deg, #3c210e 0%, #1d110c 42%, #030712 85%, #030712 100%)",
  4: "linear-gradient(135deg, #420c14 0%, #20080d 42%, #030712 85%, #030712 100%)",
  5: "linear-gradient(135deg, #31104d 0%, #180a29 42%, #030712 85%, #030712 100%)",
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ThemePage({ params }: PageProps) {
  const { slug } = use(params);
  const theme = getThemeBySlug(slug);
  const [previewPoster, setPreviewPoster] = useState<PosterInfo | null>(null);

  if (!theme) {
    notFound();
  }

  const getPoster = (psId: string): PosterInfo => {
    return (
      getPosterByPsId(psId) || {
        id: psId,
        psNumber: 0,
        title: "",
        themeId: theme.id,
        themeTitle: theme.title,
        posterUrl: `/posters/${psId.toUpperCase()}.svg`,
        fileName: `${psId.toUpperCase()}.svg`,
        isPlaceholder: true,
        updatedAt: null,
      }
    );
  };

  const pageBackground = THEME_PAGE_BACKGROUNDS[theme.number];

  return (
    <div className="min-h-screen bg-[#030712] relative text-white font-sans selection:bg-cyan-500/30 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 overflow-x-hidden">
      {pageBackground && (
        <div
          className="fixed inset-0 pointer-events-none z-0"
          style={{ background: pageBackground }}
          aria-hidden="true"
        />
      )}
      <div className="max-w-[1400px] mx-auto space-y-8 relative z-10">
        {/* Navigation */}
        <div className="border-b border-white/10 pb-4 flex items-center justify-between">
          <Link
            href="/#problems"
            className="inline-flex items-center gap-2 text-xs font-mono text-slate-300 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Back to Themes
          </Link>

          <Link
            href="/themes"
            className="text-xs font-mono text-slate-400 hover:text-white transition-colors"
          >
            All Themes
          </Link>
        </div>

        {/* Theme Header */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 sm:p-8 space-y-3 min-w-0">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 block">
            Theme 0{theme.number}
          </span>

          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
            {theme.title}
          </h1>

          <p className="text-white/70 text-sm leading-relaxed">
            {theme.detailedDescription}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-mono text-white/50">
            <span>{theme.problemStatements.length} Problem Statements</span>
            <span>•</span>
            <span className="text-cyan-400">Posters &amp; Official Dossiers Ready</span>
          </div>
        </div>

        {/* Problem Statements */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-3 gap-2">
            <h2 className="text-lg font-bold text-white">
              Problem Statements
            </h2>
            <span className="text-xs font-mono text-slate-400">
              Preview or download official posters below
            </span>
          </div>

          <div className="space-y-6">
            {theme.problemStatements.map((ps: ProblemStatement, index: number) => {
              const poster = getPoster(ps.id);
              const posterExt = poster.fileName.split(".").pop() || "jpg";

              return (
                <div
                  key={ps.id}
                  id={ps.id.toLowerCase()}
                  className="bg-white/[0.02] border border-white/10 hover:border-cyan-500/30 rounded-2xl p-4 sm:p-8 space-y-5 transition-all shadow-lg relative group min-w-0"
                >
                  {/* Top Bar with Badges and Download Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-cyan-400 px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20">
                        {ps.id}
                      </span>
                      <span className="text-white/30 text-xs">•</span>
                      <span className="text-xs font-mono text-white/50 uppercase tracking-wider">
                        {ps.track}
                      </span>
                    </div>

                    {/* Action Buttons: Preview, Download Poster */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Preview Poster */}
                      <button
                        type="button"
                        onClick={() => setPreviewPoster(poster)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-mono transition-colors cursor-pointer"
                        title="Preview infographic poster"
                      >
                        <span className="material-symbols-outlined text-sm text-cyan-400">
                          visibility
                        </span>
                        <span>Preview</span>
                      </button>

                      {/* Download Poster */}
                      <a
                        href={poster.posterUrl}
                        download={`Solve-A-Thon-2026-${ps.id}-Poster.${posterExt}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-bold transition-all shadow-md shadow-cyan-500/20 group cursor-pointer"
                        title="Download full infographic poster"
                      >
                        <span className="material-symbols-outlined text-sm group-hover:translate-y-0.5 transition-transform">
                          image
                        </span>
                        <span>Download Poster</span>
                      </a>
                    </div>
                  </div>

                  {/* Title & Summary */}
                  <div className="space-y-1.5">
                    <h3 className="text-lg sm:text-xl font-bold text-white">
                      {ps.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                      {ps.description}
                    </p>
                  </div>

                  {/* Context */}
                  <div className="space-y-1.5 pt-1">
                    <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                      Background &amp; Context
                    </h4>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                      {ps.detailedDescription}
                    </p>
                  </div>

                  {/* Challenges & Requirements */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                        Challenges
                      </h4>
                      <ul className="list-disc pl-4 space-y-1.5 text-xs text-white/70 leading-relaxed">
                        {ps.challenges.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                        Key Requirements
                      </h4>
                      <ul className="list-disc pl-4 space-y-1.5 text-xs text-white/70 leading-relaxed">
                        {ps.requirements.map((r, idx) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Guidelines */}
                  {ps.guidelines && ps.guidelines.length > 0 && (
                    <div className="pt-2 border-t border-white/5 text-xs text-white/60 leading-relaxed">
                      <span className="font-semibold text-white/80">Guidelines: </span>
                      {ps.guidelines.join(" ")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Download Full Official Theme Dossier Button at the Bottom */}
        <div className="pt-8 pb-14 flex flex-col items-center justify-center gap-3">
          <a
            href={`/docs/Theme_${theme.number}.docx`}
            download={`Theme_${theme.number}.docx`}
            className="px-5 sm:px-7 py-3.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center text-center gap-2.5 sm:gap-3 cursor-pointer max-w-full"
          >
            <span className="material-symbols-outlined text-lg shrink-0">download</span>
            <span>{`Download Official Theme ${theme.number} Dossier (.docx)`}</span>
          </a>
          <p className="text-[11px] font-mono text-slate-400 text-center">
            Includes Theme Rationale, Statement Index, and complete Problem Statement specifications in official format.
          </p>
        </div>
      </div>

      {/* Lightbox / Modal for Previewing Poster */}
      {previewPoster && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
          onClick={() => setPreviewPoster(null)}
        >
          <div
            className="relative max-w-4xl max-h-[92vh] w-full bg-[#0a0f1d] border border-cyan-500/30 rounded-3xl p-4 sm:p-6 flex flex-col gap-4 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start sm:items-center justify-between gap-3 sm:gap-4 pb-3 border-b border-white/10 shrink-0">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-cyan-400">
                    {previewPoster.id}
                  </span>
                  <span className="text-white/30">•</span>
                  <span className="text-xs font-mono text-slate-400">
                    Infographic Poster Preview
                  </span>
                </div>
                <h3 className="font-bold text-sm sm:text-base text-white mt-1 leading-snug break-words">
                  {previewPoster.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewPoster.posterUrl}
                  download={`Solve-A-Thon-2026-${previewPoster.id}-Poster.${previewPoster.fileName.split('.').pop()}`}
                  className="h-9 px-3 sm:px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-sm leading-none">download</span>
                  <span>Download Poster</span>
                </a>

                <button
                  type="button"
                  onClick={() => setPreviewPoster(null)}
                  aria-label="Close preview"
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer inline-flex items-center justify-center shrink-0"
                >
                  <span className="material-symbols-outlined text-base leading-none">close</span>
                </button>
              </div>
            </div>

            {/* Poster Image Container */}
            <div className="flex-1 overflow-auto rounded-xl bg-black/60 flex items-center justify-center p-2">
              <img
                src={`${previewPoster.posterUrl}?v=${previewPoster.updatedAt || '0'}`}
                alt={previewPoster.title}
                className="max-h-[75vh] w-auto object-contain rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
