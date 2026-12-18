"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import {
  HackathonTimerState,
  DEFAULT_TIMER_STATE,
  normalizeSyncIntervalMs,
} from "@/lib/timer";

interface LiveTimerData extends HackathonTimerState {
  currentRemainingSeconds: number;
  isCompleted: boolean;
  serverTime: number;
}

export default function HackathonTimerPage() {
  const [timerData, setTimerData] = useState<LiveTimerData>(() => ({
    ...DEFAULT_TIMER_STATE,
    currentRemainingSeconds: DEFAULT_TIMER_STATE.remainingSeconds,
    isCompleted: false,
    serverTime: Date.now(),
  }));

  const [remaining, setRemaining] = useState<number>(DEFAULT_TIMER_STATE.remainingSeconds);
  const [timerReady, setTimerReady] = useState(false);
  const [syncIntervalMs, setSyncIntervalMs] = useState<number>(DEFAULT_TIMER_STATE.syncIntervalMs);

  const [isFullscreen, setIsFullscreen] = useState(false);

  const localTargetRef = useRef<number | null>(null);
  const localStatusRef = useRef<string>(DEFAULT_TIMER_STATE.status);
  const localRemainingRef = useRef<number>(DEFAULT_TIMER_STATE.remainingSeconds);
  const serverOffsetRef = useRef<number>(0);
  const syncIntervalRef = useRef<number>(DEFAULT_TIMER_STATE.syncIntervalMs);
  const timerReadyRef = useRef<boolean>(false);

  // Hydrate immediately from localStorage cache on mount for instant transition from /launch
  useEffect(() => {
    try {
      const cachedRaw = localStorage.getItem("solvathon_timer_state_cache");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && typeof parsed.currentRemainingSeconds === "number") {
          const offset = parsed.serverTime ? Date.now() - parsed.serverTime : 0;
          const computedRemaining =
            parsed.status === "RUNNING" && parsed.targetTimestamp
              ? Math.max(0, Math.floor((parsed.targetTimestamp - (Date.now() - offset)) / 1000))
              : parsed.currentRemainingSeconds;

          setTimerData({ ...parsed, currentRemainingSeconds: computedRemaining });
          localStatusRef.current = parsed.status;
          localTargetRef.current = parsed.targetTimestamp;
          localRemainingRef.current = computedRemaining;
          if (parsed.serverTime) {
            serverOffsetRef.current = offset;
          }
          if (typeof parsed.syncIntervalMs === "number") {
            const normalizedSync = normalizeSyncIntervalMs(parsed.syncIntervalMs);
            syncIntervalRef.current = normalizedSync;
            setSyncIntervalMs(normalizedSync);
          }
          setRemaining(computedRemaining);
          timerReadyRef.current = true;
          setTimerReady(true);
        }
      }
    } catch {}
  }, []);

  // Fetch live state from server API
  const fetchTimerState = useCallback(async () => {
    try {
      const url = syncIntervalRef.current <= 2000 ? `/api/timer?_=${Date.now()}` : "/api/timer";
      const res = await fetch(url, { cache: "no-store" });

      if (!res.ok) return;

      const data: LiveTimerData & { offlineFallback?: boolean } = await res.json();

      // Prevent stale edge-cached STOPPED or offlineFallback data from overwriting a freshly launched state
      let chosenData: LiveTimerData = data;
      try {
        const cachedRaw = localStorage.getItem("solvathon_timer_state_cache");
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (
            cached &&
            typeof cached.updatedAt === "number" &&
            cached.updatedAt > (data.updatedAt || 0) &&
            (Date.now() - cached.updatedAt < 10_000 || data.offlineFallback)
          ) {
            const offset = cached.serverTime ? Date.now() - cached.serverTime : serverOffsetRef.current;
            const recomputedRemaining =
              cached.status === "RUNNING" && cached.targetTimestamp
                ? Math.max(0, Math.floor((cached.targetTimestamp - (Date.now() - offset)) / 1000))
                : cached.currentRemainingSeconds ?? cached.remainingSeconds;
            chosenData = {
              ...cached,
              currentRemainingSeconds: recomputedRemaining,
            };
          }
        }
      } catch {}

      const nextSyncMs = normalizeSyncIntervalMs(chosenData.syncIntervalMs);
      chosenData = { ...chosenData, syncIntervalMs: nextSyncMs };

      try {
        localStorage.setItem("solvathon_timer_state_cache", JSON.stringify(chosenData));
      } catch {}
      setTimerData(chosenData);

      localStatusRef.current = chosenData.status;
      localTargetRef.current = chosenData.targetTimestamp;
      localRemainingRef.current = chosenData.currentRemainingSeconds;

      if (chosenData.serverTime) {
        serverOffsetRef.current = Date.now() - chosenData.serverTime;
      }

      if (syncIntervalRef.current !== nextSyncMs) {
        syncIntervalRef.current = nextSyncMs;
        setSyncIntervalMs(nextSyncMs);
      }

      timerReadyRef.current = true;
      setTimerReady(true);
    } catch {
      // On error, try to fall back to cached state
      if (!timerReadyRef.current && typeof window !== "undefined") {
        try {
          const cached = localStorage.getItem("solvathon_timer_state_cache");
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && typeof parsed.currentRemainingSeconds === "number") {
              setTimerData(parsed);
              localStatusRef.current = parsed.status;
              localTargetRef.current = parsed.targetTimestamp;
              localRemainingRef.current = parsed.currentRemainingSeconds;
            }
          }
        } catch {}
      }
      timerReadyRef.current = true;
      setTimerReady(true);
    }
  }, []);

  // Adaptive background sync loop (dynamically follows admin-configured syncIntervalMs)
  useEffect(() => {
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const poll = async () => {
      await fetchTimerState();
      if (!cancelled) {
        timeoutId = setTimeout(poll, syncIntervalRef.current);
      }
    };

    poll();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [syncIntervalMs, fetchTimerState]);

  // Smooth client-side 100ms tick loop
  useEffect(() => {
    const tickInterval = setInterval(() => {
      const now = Date.now() - serverOffsetRef.current;

      if (localStatusRef.current === "RUNNING" && localTargetRef.current) {
        const diffMs = localTargetRef.current - now;
        if (diffMs <= 0) {
          setRemaining(0);
        } else {
          setRemaining(Math.floor(diffMs / 1000));
        }
      } else {
        setRemaining(localRemainingRef.current);
      }
    }, 100);

    return () => clearInterval(tickInterval);
  }, []);

  // Fullscreen trigger (enter fullscreen)
  const enterFullscreen = () => {
    if (!document.fullscreenElement) {
      const el = document.documentElement as any;
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      } else if (el.msRequestFullscreen) {
        el.msRequestFullscreen();
      }
    }
  };

  // Fullscreen state listener (exited only when Escape is pressed on keyboard)
  useEffect(() => {
    const handleFsChange = () => {
      const isFs = Boolean(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      setIsFullscreen(isFs);
    };

    handleFsChange();
    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);
    document.addEventListener("mozfullscreenchange", handleFsChange);
    document.addEventListener("MSFullscreenChange", handleFsChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
      document.removeEventListener("mozfullscreenchange", handleFsChange);
      document.removeEventListener("MSFullscreenChange", handleFsChange);
    };
  }, []);

  // 24-hour time calculations without days (e.g. 24:00:00)
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  const hStr = String(hours).padStart(2, "0");
  const mStr = String(minutes).padStart(2, "0");
  const sStr = String(seconds).padStart(2, "0");

  return (
      <div className="min-h-screen bg-[#07090E] text-white font-sans selection:bg-cyan-500/30 relative flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden select-none" suppressHydrationWarning>
      <style>{`header[data-site-header="true"] { display: none !important; }`}</style>

      {/* Fullscreen Button — fades out upon entering fullscreen and only returns when Esc is pressed */}
      <button
        onClick={enterFullscreen}
        aria-label="Enter Fullscreen"
        title="Enter Fullscreen"
        className={`fixed top-6 right-6 z-50 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-xs font-mono uppercase tracking-wider transition-opacity duration-500 cursor-pointer flex items-center justify-center backdrop-blur-md shadow-lg ${
          isFullscreen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        Fullscreen
      </button>

      {/* Centered Content: Only the two lines of text and the timer — fades in after server confirms data */}
      <main
        className="relative z-10 flex flex-col items-center justify-center text-center"
        style={{ opacity: timerReady ? 1 : 0, transition: 'opacity 0.4s ease-in-out' }}
      >
        {/* Title just above the timer */}
        <div className="mb-6 sm:mb-8 md:mb-12 flex flex-col items-center">
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white uppercase drop-shadow-md">
            {timerData.title || "SOLVE-A-THON 2027"}
          </h1>
        </div>

        {/* Timer at the center: 24:00:00 (no extra cards or sections) */}
        <div
          className="font-mono font-black tracking-tight tabular-nums select-none flex items-center justify-center drop-shadow-[0_0_60px_rgba(56,189,248,0.35)]"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "clamp(2.5rem, 14vw, 13rem)",
            lineHeight: 1,
          }}
          suppressHydrationWarning
        >
          <span className="text-white drop-shadow-[0_0_35px_rgba(56,189,248,0.25)]">{hStr}</span>
          <span className="text-cyan-400/70 mx-1 sm:mx-2 md:mx-4">:</span>
          <span className="text-white drop-shadow-[0_0_35px_rgba(56,189,248,0.25)]">{mStr}</span>
          <span className="text-cyan-400/70 mx-1 sm:mx-2 md:mx-4">:</span>
          <span className="text-cyan-300 drop-shadow-[0_0_40px_rgba(56,189,248,0.5)]">{sStr}</span>
        </div>
      </main>
    </div>
  );
}
