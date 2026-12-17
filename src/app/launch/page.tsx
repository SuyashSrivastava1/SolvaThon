"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function TimerLaunchPage() {
  const router = useRouter();
  const [checkingUrlKey, setCheckingUrlKey] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [secretKey, setSecretKey] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [authError, setAuthError] = useState("");
  const [launching, setLaunching] = useState(false);
  const [launchError, setLaunchError] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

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

  useEffect(() => {
    const verifyUrlKey = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const key = params.get("key");
        if (key) {
          window.history.replaceState({}, "", window.location.pathname);
          const res = await fetch("/api/timer/launch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "VERIFY", key }),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.success) {
            setSecretKey(key);
            setUnlocked(true);
          } else {
            setAuthError(data.error || "Invalid launch key.");
          }
        }
      } catch {
        setAuthError("Unable to verify launch key.");
      } finally {
        setCheckingUrlKey(false);
      }
    };

    verifyUrlKey();
  }, []);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (verifying || !pinInput.trim()) return;

    setVerifying(true);
    setAuthError("");
    try {
      const candidate = pinInput.trim();
      const res = await fetch("/api/timer/launch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "VERIFY", key: candidate }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setSecretKey(candidate);
        setPinInput("");
        setUnlocked(true);
      } else {
        setAuthError(data.error || "Invalid PIN or secret key.");
      }
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  const handleLaunch = async () => {
    if (launching) return;
    setLaunching(true);
    setLaunchError("");

    try {
      const res = await fetch("/api/timer/launch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "START", key: secretKey }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success && data.state) {
        try {
          localStorage.setItem("solvathon_timer_state_cache", JSON.stringify(data.state));
        } catch {}
        router.replace("/timer");
        return;
      }

      setLaunchError(data.error || "Failed to start timer.");
      setLaunching(false);
    } catch {
      setLaunchError("Network error while starting timer.");
      setLaunching(false);
    }
  };

  if (checkingUrlKey) {
    return (
      <div className="min-h-screen bg-[#07090E]">
        <style>{`header[data-site-header="true"] { display: none !important; }`}</style>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#07090E] flex items-center justify-center p-4 select-none">
        <style>{`header[data-site-header="true"] { display: none !important; }`}</style>
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-xs flex flex-col gap-3 bg-white/[0.03] border border-white/10 rounded-2xl p-6 shadow-2xl"
        >
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Enter Launch PIN / Key"
            autoFocus
            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder:text-slate-500 text-sm font-mono focus:outline-none focus:border-red-500/60"
          />
          <button
            type="submit"
            disabled={verifying || !pinInput.trim()}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-sm uppercase tracking-wider transition-colors cursor-pointer"
          >
            {verifying ? "Verifying..." : "Unlock"}
          </button>
          {authError && (
            <p className="text-xs text-red-400 font-mono text-center">{authError}</p>
          )}
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090E] relative flex flex-col items-center justify-center p-6 overflow-hidden select-none">
      <style>{`header[data-site-header="true"] { display: none !important; }`}</style>
      <button
        type="button"
        onClick={enterFullscreen}
        aria-label="Enter Fullscreen"
        title="Enter Fullscreen"
        className={`fixed top-6 right-6 z-50 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-xs font-mono uppercase tracking-wider transition-opacity duration-500 cursor-pointer flex items-center justify-center backdrop-blur-md shadow-lg ${
          isFullscreen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        Fullscreen
      </button>

      <button
        type="button"
        onClick={handleLaunch}
        disabled={launching}
        aria-label="Start 24-hour timer"
        style={{ borderRadius: "50%" }}
        className="w-56 h-56 sm:w-72 sm:h-72 rounded-[9999px] bg-gradient-to-b from-red-500 via-red-600 to-red-700 hover:from-red-400 hover:via-red-500 hover:to-red-600 active:scale-95 shadow-[0_0_80px_rgba(239,68,68,0.55),inset_0_4px_12px_rgba(255,255,255,0.35)] border-4 border-red-400/40 transition-all duration-200 cursor-pointer flex items-center justify-center disabled:opacity-75"
      >
        {launching && (
          <span
            style={{ borderRadius: "50%" }}
            className="w-10 h-10 border-4 border-white/30 border-t-white animate-spin"
          />
        )}
      </button>
      {launchError && (
        <p className="mt-6 text-xs text-red-400 font-mono text-center">{launchError}</p>
      )}
    </div>
  );
}
