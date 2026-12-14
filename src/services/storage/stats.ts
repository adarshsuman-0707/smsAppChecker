import type { ScanRecord } from './scanStore';

const DAY = 86_400_000;

export interface Stats {
  total: number;
  spam: number;
  suspicious: number;
  safe: number;
  today: number; // spam+suspicious today
  daily: { label: string; count: number }[]; // last 7 days, threats per day
  recent: ScanRecord[];
  scannedToday: number;
  scannedWeek: number;
  scannedMonth: number;
}

export function computeStats(list: ScanRecord[], now = Date.now()): Stats {
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  const daily = Array.from({ length: 7 }, (_, i) => {
    const start = startOfToday - (6 - i) * DAY;
    const d = new Date(start);
    const count = list.filter((r) => r.prediction !== 'ham' && r.createdAt >= start && r.createdAt < start + DAY).length;
    return { label: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()], count };
  });
  return {
    total: list.length,
    spam: list.filter((r) => r.prediction === 'spam').length,
    suspicious: list.filter((r) => r.prediction === 'suspicious').length,
    safe: list.filter((r) => r.prediction === 'ham').length,
    today: list.filter((r) => r.prediction !== 'ham' && r.createdAt >= startOfToday).length,
    daily,
    recent: list.slice(0, 5),
    scannedToday: list.filter((r) => r.createdAt >= startOfToday).length,
    scannedWeek: list.filter((r) => r.createdAt >= now - 7 * DAY).length,
    scannedMonth: list.filter((r) => r.createdAt >= now - 30 * DAY).length,
  };
}

/**
 * Documented security score (see ARCHITECTURE.md):
 * 100 - min(60, 4*threats in last 7 days) - 10 if no scan in the last 7 days. Clamped 0-100.
 * Returns null when there is no data yet (we do not show a made-up score).
 */
export function securityScore(list: ScanRecord[], now = Date.now()): number | null {
  if (list.length === 0) return null;
  const week = list.filter((r) => r.createdAt >= now - 7 * DAY);
  const threats = week.filter((r) => r.prediction !== 'ham').length;
  const penalty = Math.min(60, 4 * threats) + (week.length === 0 ? 10 : 0);
  return Math.max(0, Math.min(100, 100 - penalty));
}
