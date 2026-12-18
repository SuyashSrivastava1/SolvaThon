export type TimerStatus = "STOPPED" | "RUNNING" | "PAUSED";

export const FAST_SYNC_INTERVAL_MS = 1000;
export const NORMAL_SYNC_INTERVAL_MS = 10000;
export const MIN_SYNC_INTERVAL_MS = 500;
export const MAX_SYNC_INTERVAL_MS = 60000;

export function normalizeSyncIntervalMs(ms?: number | null): number {
  if (typeof ms !== "number" || !Number.isFinite(ms)) {
    return NORMAL_SYNC_INTERVAL_MS;
  }
  return Math.min(MAX_SYNC_INTERVAL_MS, Math.max(MIN_SYNC_INTERVAL_MS, Math.round(ms)));
}

export interface HackathonTimerState {
  status: TimerStatus;
  durationSeconds: number; // Initial duration configured by admin (e.g. 24h = 86400)
  remainingSeconds: number; // Frozen remaining seconds when paused/stopped
  targetTimestamp: number | null; // Milliseconds timestamp of target end time when RUNNING
  startedAt: number | null;
  pausedAt: number | null;
  updatedAt: number;
  title: string;
  phaseLabel: string;
  syncIntervalMs: number; // Polling interval in ms for /timer clients
}

export const DEFAULT_TIMER_STATE: HackathonTimerState = {
  status: "STOPPED",
  durationSeconds: 24 * 3600, // 24 hours
  remainingSeconds: 24 * 3600,
  targetTimestamp: null,
  startedAt: null,
  pausedAt: null,
  updatedAt: Date.now(),
  title: "Solve-a-thon 2026",
  phaseLabel: "Official 24-Hour Hackathon Clock",
  syncIntervalMs: NORMAL_SYNC_INTERVAL_MS,
};

/**
 * Calculates the current real-time remaining seconds for a given timer state.
 */
export function calculateCurrentRemaining(state: HackathonTimerState): number {
  if (state.status === "RUNNING" && state.targetTimestamp) {
    const diff = Math.floor((state.targetTimestamp - Date.now()) / 1000);
    return Math.max(0, diff);
  }
  return Math.max(0, state.remainingSeconds);
}

const globalForTimerFallback = globalThis as typeof globalThis & {
  __solvathonTimerFallback?: HackathonTimerState;
};

/**
 * Retrieves the in-memory fallback timer state when the database is unreachable.
 */
export function getFallbackTimerState(): HackathonTimerState {
  return globalForTimerFallback.__solvathonTimerFallback || DEFAULT_TIMER_STATE;
}

/**
 * Updates the in-memory fallback timer state.
 */
export function setFallbackTimerState(state: HackathonTimerState): void {
  globalForTimerFallback.__solvathonTimerFallback = { ...state };
}
