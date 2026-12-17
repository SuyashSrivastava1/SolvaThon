import HomeClient, { calcCountdownSnapshot } from "@/components/HomeClient";
import { getParticipantCount } from "@/actions/stats";
import { getSystemSettings } from "@/actions/team";
import eventConfig from "@/data/eventConfig.json";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, participantCount] = await Promise.all([
    getSystemSettings().catch(() => null),
    getParticipantCount().catch(() => 100),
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
