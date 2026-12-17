import HomeClient from "@/components/HomeClient";
import { calcCountdownSnapshot } from "@/lib/countdown";
import { getParticipantCount } from "@/actions/stats";
import { getSystemSettings } from "@/actions/team";
import eventConfig from "@/data/eventConfig.json";

export const dynamic = "force-dynamic";

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise.catch(() => fallback),
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

export default async function HomePage() {
  const [settings, participantCount] = await Promise.all([
    withTimeout(getSystemSettings(), 3000, null),
    withTimeout(getParticipantCount(), 3000, 100),
  ]);

  const rawDate = settings?.targetDate || eventConfig.targetDate;
  const parsed = new Date(rawDate);
  const validTarget = isNaN(parsed.getTime()) ? new Date(eventConfig.targetDate) : parsed;
  const initialCountdown = calcCountdownSnapshot(validTarget);

  return (
    <HomeClient
      initialTargetDate={validTarget.toISOString()}
      initialParticipantCount={participantCount}
      initialCountdown={initialCountdown}
    />
  );
}
