import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import prisma from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rateLimit";
import {
  DEFAULT_TIMER_STATE,
  HackathonTimerState,
  calculateCurrentRemaining,
  getFallbackTimerState,
  setFallbackTimerState,
} from "@/lib/timer";

export const dynamic = "force-dynamic";

const DURATION_24H = 24 * 3600;

function isValidLaunchKey(provided?: string | null): boolean {
  const expectedKey = (process.env.TIMER_LAUNCH_KEY || process.env.ADMIN_ACCESS_KEY || "").trim();
  const candidate = (provided || "").trim();

  if (!expectedKey || !candidate) {
    return false;
  }

  const expectedDigest = createHash("sha256").update(expectedKey).digest();
  const candidateDigest = createHash("sha256").update(candidate).digest();
  return timingSafeEqual(expectedDigest, candidateDigest);
}

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  const rateLimit = checkRateLimit(`timer_launch:${clientIp}`, 10, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many attempts. Please wait a minute." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: { action?: "VERIFY" | "START"; key?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isValidLaunchKey(body.key)) {
    return NextResponse.json(
      { success: false, error: "Invalid PIN or secret key." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (body.action === "VERIFY") {
    return NextResponse.json(
      { success: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Load current timer state from DB, falling back to in-memory store if DB is unreachable
  let state: HackathonTimerState = getFallbackTimerState();
  try {
    const config = await prisma.systemConfig.findUnique({
      where: { key: "hackathon_timer" },
    });
    if (config?.value) {
      try {
        state = { ...DEFAULT_TIMER_STATE, ...JSON.parse(config.value) };
      } catch (e) {
        console.error("Failed to parse hackathon_timer config in launch:", e);
      }
    }
  } catch {
    state = getFallbackTimerState();
  }

  const currentRemaining = calculateCurrentRemaining(state);
  if (state.status === "RUNNING" && currentRemaining > 0) {
    return NextResponse.json(
      {
        success: true,
        alreadyRunning: true,
        state: {
          ...state,
          currentRemainingSeconds: currentRemaining,
          isCompleted: false,
          serverTime: Date.now(),
        },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const now = Date.now();
  const nextState: HackathonTimerState = {
    ...state,
    status: "RUNNING",
    durationSeconds: DURATION_24H,
    remainingSeconds: DURATION_24H,
    targetTimestamp: now + DURATION_24H * 1000,
    startedAt: now,
    pausedAt: null,
    updatedAt: now,
    title: state.title || DEFAULT_TIMER_STATE.title,
    phaseLabel: state.phaseLabel || DEFAULT_TIMER_STATE.phaseLabel,
  };

  setFallbackTimerState(nextState);

  try {
    await prisma.systemConfig.upsert({
      where: { key: "hackathon_timer" },
      update: {
        value: JSON.stringify(nextState),
        updatedAt: new Date(),
      },
      create: {
        key: "hackathon_timer",
        value: JSON.stringify(nextState),
      },
    });
  } catch (error) {
    console.error("POST /api/timer/launch upsert error:", error);
    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json(
        {
          success: true,
          offlineFallback: true,
          state: {
            ...nextState,
            currentRemainingSeconds: DURATION_24H,
            isCompleted: false,
            serverTime: now,
          },
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { success: false, error: "Database error starting timer." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      success: true,
      state: {
        ...nextState,
        currentRemainingSeconds: DURATION_24H,
        isCompleted: false,
        serverTime: now,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
