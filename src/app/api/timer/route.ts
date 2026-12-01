import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  DEFAULT_TIMER_STATE,
  HackathonTimerState,
  calculateCurrentRemaining,
  getFallbackTimerState,
  setFallbackTimerState,
} from "@/lib/timer";

export const dynamic = "force-dynamic";
export const revalidate = 3;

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

    setFallbackTimerState(state);

    const currentRemainingSeconds = calculateCurrentRemaining(state);
    const isCompleted = state.status === "RUNNING" && currentRemainingSeconds <= 0;

    return NextResponse.json(
      {
        ...state,
        currentRemainingSeconds,
        isCompleted,
        serverTime: Date.now(),
      },
      {
        headers: {
          "Cache-Control": "public, max-age=1, s-maxage=3, stale-while-revalidate=5",
          "CDN-Cache-Control": "public, s-maxage=3, stale-while-revalidate=5",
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
