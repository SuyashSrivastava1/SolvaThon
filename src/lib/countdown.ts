export interface CountdownSnapshot {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function calcCountdownSnapshot(target: Date): CountdownSnapshot {
  const diff = target.getTime() - Date.now();
  if (isNaN(diff) || diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
  };
}
