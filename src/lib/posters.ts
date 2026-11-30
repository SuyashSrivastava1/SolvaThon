import postersData from "@/data/posters.json";

export interface PosterInfo {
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

export const allPosters: PosterInfo[] = postersData as PosterInfo[];

export function getPosterByPsId(psId: string): PosterInfo | undefined {
  if (!psId) return undefined;
  const normalized = psId.toUpperCase();
  return allPosters.find((p) => p.id.toUpperCase() === normalized);
}

export function getPosterUrl(psId: string): string {
  const p = getPosterByPsId(psId);
  return p?.posterUrl || `/posters/${psId.toUpperCase()}.png`;
}

export function getPosterFileExt(psId: string): string {
  const p = getPosterByPsId(psId);
  return p?.fileName?.split('.').pop() || 'png';
}
