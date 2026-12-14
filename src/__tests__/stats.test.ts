import { computeStats, securityScore } from '@/src/services/storage/stats';
import { matchesCategory } from '@/src/services/storage/categories';
import type { ScanRecord } from '@/src/services/storage/scanStore';

const NOW = new Date('2026-12-14T12:00:00').getTime();
const mk = (p: ScanRecord['prediction'], ageDays = 0, body = 'x'): ScanRecord => ({
  id: String(Math.random()), source: 'manual', body, prediction: p, category: null, riskScore: null,
  reasons: [], favourite: false, createdAt: NOW - ageDays * 86_400_000,
});

describe('stats', () => {
  it('score is null with no data (nothing fabricated)', () => expect(securityScore([], NOW)).toBeNull());
  it('score formula', () => {
    expect(securityScore([mk('ham')], NOW)).toBe(100);
    expect(securityScore([mk('spam'), mk('suspicious'), mk('ham')], NOW)).toBe(92);
    expect(securityScore(Array.from({ length: 30 }, () => mk('spam')), NOW)).toBe(40);
    expect(securityScore([mk('ham', 10)], NOW)).toBe(90);
  });
  it('counts and daily buckets', () => {
    const s = computeStats([mk('spam'), mk('spam', 1), mk('ham'), mk('suspicious', 2)], NOW);
    expect(s).toMatchObject({ total: 4, spam: 2, suspicious: 1, safe: 1, today: 1 });
    expect(s.daily).toHaveLength(7);
    expect(s.daily.reduce((a, d) => a + d.count, 0)).toBe(3);
  });
});

describe('categories', () => {
  it('matches', () => {
    expect(matchesCategory(mk('ham', 0, 'Your OTP is 123456'), 'otp')).toBe(true);
    expect(matchesCategory(mk('ham', 0, 'Rs 500 debited from A/c'), 'banking')).toBe(true);
    expect(matchesCategory(mk('ham', 0, 'hello'), 'otp')).toBe(false);
    expect(matchesCategory(mk('spam'), 'spam')).toBe(true);
  });
});
