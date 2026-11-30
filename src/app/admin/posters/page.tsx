"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface PosterItem {
  id: string;
  psNumber: number;
  title: string;
  themeId: string;
  themeTitle: string;
  posterUrl: string;
  fileName: string;
  isPlaceholder: boolean;
  updatedAt: string | null;
}

export default function AdminPostersPage() {
  const { user, isAdmin } = useAuth();
  const [posters, setPosters] = useState<PosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [previewPoster, setPreviewPoster] = useState<PosterItem | null>(null);

  // Hidden file input ref mapped by PS ID
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const fetchPosters = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await fetch("/api/posters", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.posters)) {
        setPosters(data.posters);
      } else {
        setErrorMsg(data.error || "Failed to load poster data");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Network error loading posters");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosters();
  }, []);

  const handleFileUpload = async (psId: string, file: File) => {
    try {
      setUploadingId(psId);
      setErrorMsg("");
      setSuccessMsg("");

      const formData = new FormData();
      formData.append("psId", psId);
      formData.append("file", file);

      const res = await fetch("/api/posters", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        setSuccessMsg(`Successfully uploaded poster for ${psId}!`);
        // Refresh posters
        await fetchPosters();
      } else {
        setErrorMsg(data.error || `Failed to upload poster for ${psId}`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error uploading file");
    } finally {
      setUploadingId(null);
    }
  };

  const handleResetToPlaceholder = async (psId: string) => {
    if (!confirm(`Are you sure you want to reset ${psId} back to the default SVG placeholder poster?`)) {
      return;
    }

    try {
      setUploadingId(psId);
      setErrorMsg("");
      setSuccessMsg("");

      const res = await fetch(`/api/posters?psId=${psId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Reset ${psId} to default placeholder!`);
        await fetchPosters();
      } else {
        setErrorMsg(data.error || `Failed to reset poster for ${psId}`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error resetting poster");
    } finally {
      setUploadingId(null);
    }
  };

  const filteredPosters = posters.filter((p) => {
    const matchesTheme = selectedTheme === "ALL" || p.themeId === selectedTheme;
    const matchesSearch =
      p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.themeTitle.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTheme && matchesSearch;
  });

  const totalCount = posters.length;
  const uploadedCount = posters.filter((p) => !p.isPlaceholder).length;
  const placeholderCount = totalCount - uploadedCount;

  return (
    <div className="min-h-screen bg-[#030712] relative text-white font-sans selection:bg-cyan-500/30 py-10 px-4 sm:px-6 lg:px-8">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none mix-blend-overlay"></div>
      <div className="absolute top-10 left-1/4 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[160px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[160px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-8">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-5 gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Back to Admin Portal
            </Link>
            <span className="text-white/20">•</span>
            <Link
              href="/themes"
              className="text-xs font-mono text-slate-400 hover:text-white transition-colors"
            >
              View Public Themes
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm">photo_library</span>
            Problem Statement Poster Management
          </div>
        </div>

        {/* Title & Stats */}
        <div className="space-y-4">
          <div>
            <h1
              style={{ fontFamily: "'Outfit', sans-serif" }}
              className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase"
            >
              Problem Statement Posters
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Upload custom infographic posters for each problem statement, or preview and manage the built-in SVG dossier placeholders.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-[#0b1329] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-slate-400">Total Statements</span>
                <p className="text-2xl font-bold text-white font-mono mt-0.5">{totalCount}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <span className="material-symbols-outlined text-xl">assignment</span>
              </div>
            </div>

            <div className="bg-[#0b1329] border border-emerald-500/20 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-emerald-400">Custom Posters Uploaded</span>
                <p className="text-2xl font-bold text-emerald-300 font-mono mt-0.5">{uploadedCount}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <span className="material-symbols-outlined text-xl">check_circle</span>
              </div>
            </div>

            <div className="bg-[#0b1329] border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-amber-400">Placeholders Active</span>
                <p className="text-2xl font-bold text-amber-300 font-mono mt-0.5">{placeholderCount}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <span className="material-symbols-outlined text-xl">pending</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
            <span className="material-symbols-outlined text-base">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center gap-2">
            <span className="material-symbols-outlined text-base">check_circle</span>
            <span>{successMsg}</span>
          </div>
        )}

        {/* Filters Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#080e1e] p-4 rounded-2xl border border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {["ALL", "theme-1", "theme-2", "theme-3", "theme-4", "theme-5"].map((tid) => {
              const label =
                tid === "ALL"
                  ? "All Themes"
                  : tid === "theme-1"
                  ? "Theme 1 (Mobility)"
                  : tid === "theme-2"
                  ? "Theme 2 (Infra)"
                  : tid === "theme-3"
                  ? "Theme 3 (Resource)"
                  : tid === "theme-4"
                  ? "Theme 4 (Safety)"
                  : "Theme 5 (Experience)";
              return (
                <button
                  key={tid}
                  onClick={() => setSelectedTheme(tid)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium whitespace-nowrap transition-all cursor-pointer ${
                    selectedTheme === tid
                      ? "bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/30"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="w-full md:w-72 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
              search
            </span>
            <input
              type="text"
              placeholder="Search by PS-001 or title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Posters Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
            <span className="material-symbols-outlined text-4xl text-cyan-400 animate-spin">
              hourglass_empty
            </span>
            <p className="text-slate-400 text-xs font-mono">Loading problem statement posters...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosters.map((poster) => {
              const isUploadingThis = uploadingId === poster.id;

              return (
                <div
                  key={poster.id}
                  className="bg-[#080d1a] border border-white/10 hover:border-cyan-500/40 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 shadow-xl group space-y-4"
                >
                  {/* Card Header */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-cyan-400">
                        {poster.id}
                      </span>
                      {poster.isPlaceholder ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Placeholder
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[12px]">check</span>
                          Custom Upload
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-slate-100 mt-2 line-clamp-2 leading-snug">
                      {poster.title}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-400 mt-1 uppercase line-clamp-1">
                      {poster.themeTitle}
                    </p>
                  </div>

                  {/* Poster Thumbnail / Preview */}
                  <div
                    onClick={() => setPreviewPoster(poster)}
                    className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#030712] border border-white/10 group-hover:border-cyan-500/50 cursor-pointer transition-all shadow-inner"
                  >
                    <img
                      src={`${poster.posterUrl}?v=${poster.updatedAt || '0'}`}
                      alt={poster.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <span className="px-3 py-1.5 rounded-lg bg-black/70 backdrop-blur-md text-xs font-mono text-cyan-300 border border-white/20 flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">visibility</span>
                        Preview Poster
                      </span>
                    </div>

                    <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[9px] font-mono text-slate-300">
                      {poster.fileName}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-2 border-t border-white/5 space-y-2.5">
                    {/* Hidden Input */}
                    <input
                      type="file"
                      ref={(el) => {
                        fileInputRefs.current[poster.id] = el;
                      }}
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.webp,.svg,.pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(poster.id, file);
                        e.target.value = "";
                      }}
                    />

                    {/* Upload / Replace Button */}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isUploadingThis}
                        onClick={() => fileInputRefs.current[poster.id]?.click()}
                        className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 disabled:opacity-50 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">
                          {isUploadingThis ? "hourglass_empty" : "upload"}
                        </span>
                        <span>{isUploadingThis ? "Uploading..." : poster.isPlaceholder ? "Upload Poster" : "Replace Poster"}</span>
                      </button>

                      {/* Download Link */}
                      <a
                        href={poster.posterUrl}
                        download={`Solve-A-Thon-2026-${poster.id}-Poster.${poster.fileName.split('.').pop()}`}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 flex items-center justify-center transition-colors"
                        title="Download file"
                      >
                        <span className="material-symbols-outlined text-sm">download</span>
                      </a>
                    </div>

                    {/* Reset Button (Only if custom uploaded) */}
                    {!poster.isPlaceholder && (
                      <button
                        type="button"
                        disabled={isUploadingThis}
                        onClick={() => handleResetToPlaceholder(poster.id)}
                        className="w-full text-[11px] font-mono text-rose-400 hover:text-rose-300 transition-colors text-center py-1 cursor-pointer"
                      >
                        Reset to default placeholder
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Fullscreen Poster Preview */}
        {previewPoster && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
            onClick={() => setPreviewPoster(null)}
          >
            <div
              className="relative max-w-4xl max-h-[92vh] w-full bg-[#0a0f1d] border border-cyan-500/30 rounded-3xl p-6 flex flex-col gap-4 overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-400">
                      {previewPoster.id}
                    </span>
                    <span className="text-white/30">•</span>
                    <span className="text-xs font-mono text-slate-400">
                      {previewPoster.fileName}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-white mt-1">
                    {previewPoster.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={previewPoster.posterUrl}
                    download={`Solve-A-Thon-2026-${previewPoster.id}-Poster.${previewPoster.fileName.split('.').pop()}`}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">download</span>
                    Download
                  </a>

                  <button
                    onClick={() => setPreviewPoster(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">close</span>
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
    </div>
  );
}
