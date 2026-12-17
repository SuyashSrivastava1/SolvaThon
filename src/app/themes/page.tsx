import Link from "next/link";
import { themes } from "@/data/themes";

export const metadata = {
  title: "Themes & Problem Statements | Solve-a-thon 2026",
  description: "Explore all 5 official hackathon themes and 15 problem statements for Solve-a-thon 2026.",
};

export default function ThemesCatalogPage() {
  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans selection:bg-cyan-500/30 py-10 sm:py-14 px-4 sm:px-6 lg:px-8 overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto space-y-10">
        {/* Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Back to Home
          </Link>
        </div>

        {/* Hero Section */}
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-snug">
            Hackathon Themes
          </h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Select a theme below to view all assigned problem statements, technical requirements, implementation tracks, and download the official theme dossier.
          </p>
        </div>

        {/* Themes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {themes.map((theme) => (
            <Link
              key={theme.id}
              href={`/themes/${theme.slug}`}
              className="group relative overflow-hidden p-5 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-white/30 hover:bg-white/[0.05] transition-all duration-300 shadow-xl flex flex-col justify-between space-y-5 min-w-0"
            >
              {/* Large 50%-opaque monochrome theme watermark icon in bottom-right background */}
              <span
                className="material-symbols-outlined ps-bg-icon"
                aria-hidden="true"
              >
                {theme.icon}
              </span>

              <div className="space-y-3 relative z-10">
                <span className="inline-block text-xs font-mono font-bold tracking-[0.2em] uppercase text-slate-400">
                  Theme 0{theme.number}
                </span>

                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white transition-colors mb-2 break-words">
                    {theme.title}
                  </h2>
                  <p className="text-sm text-white/70 leading-relaxed">
                    {theme.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono relative z-10">
                <span className="text-white/50">{theme.problemStatements.length} Problem Statements</span>
                <span className="text-slate-200 font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  View Statements <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
