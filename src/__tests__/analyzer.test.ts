import { parseLegacyPrediction, parseV1 } from '@/src/services/analysis/analyzer';

describe('parseLegacyPrediction', () => {
  it.each([['Spam', 'spam'], ['spam', 'spam'], ['Not Spam', 'ham'], ['ham', 'ham']])('%s -> %s', (i, o) => {
    expect(parseLegacyPrediction(i)).toBe(o);
  });
  it('rejects unexpected shapes', () => {
    expect(() => parseLegacyPrediction(undefined)).toThrow();
    expect(() => parseLegacyPrediction('maybe')).toThrow();
  });
});

describe('parseV1', () => {
  it('maps fields and keeps confidence null when absent', () => {
    const r = parseV1({ prediction: 'spam', category: 'kyc_fraud', risk_score: 80, confidence: null, reasons: ['x'], model_version: 'v1' });
    expect(r).toMatchObject({ prediction: 'spam', category: 'kyc_fraud', riskScore: 80, confidence: null, reasons: ['x'], source: 'v1' });
  });
  it('rejects invalid prediction', () => {
    expect(() => parseV1({ prediction: 'weird' })).toThrow();
    expect(() => parseV1(null)).toThrow();
  });
});
