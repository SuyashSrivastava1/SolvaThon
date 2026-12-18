import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  DEFAULT_TIMER_STATE,
  HackathonTimerState,
  calculateCurrentRemaining,
  getFallbackTimerState,
  setFallbackTimerState,
  normalizeSyncIntervalMs,
} from "@/lib/timer";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const config = await prisma.systemConfig.findUnique({
      where: { key: "hackathon_timer" },
    });

    let state: HackathonTimerState = DEFAULT_TIMER_STATE;

    if (config?.value) {
      try {
        state = { ...DEFAULT_TIMER_STATE, ...JSON.parse(config.value) };
      } catch (e) {
        console.error("Failed to parse hackathon_timer config:", e);
      }
    }

    state.syncIntervalMs = normalizeSyncIntervalMs(state.syncIntervalMs);
    setFallbackTimerState(state);

    const currentRemainingSeconds = calculateCurrentRemaining(state);
    const isCompleted = state.status === "RUNNING" && currentRemainingSeconds <= 0;
    const isFastSync = state.syncIntervalMs <= 2000;

    return NextResponse.json(
      {
        ...state,
        currentRemainingSeconds,
        isCompleted,
        serverTime: Date.now(),
      },
      {
        headers: isFastSync
          ? {
              "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
              "CDN-Cache-Control": "no-store",
              "Cloudflare-CDN-Cache-Control": "no-store",
            }
          : {
              "Cache-Control": "public, max-age=0, s-maxage=2",
              "CDN-Cache-Control": "public, s-maxage=2",
            },
      }
    );
  } catch (error: any) {
    // Graceful fallback when database is unreachable (e.g. campus firewall blocking port 6543/5432)
    const fallback = getFallbackTimerState();
    const currentRemainingSeconds = calculateCurrentRemaining(fallback);
    const isCompleted = fallback.status === "RUNNING" && currentRemainingSeconds <= 0;

    return NextResponse.json({
      ...fallback,
      currentRemainingSeconds,
      isCompleted,
      serverTime: Date.now(),
      offlineFallback: true,
    });
  }
}
