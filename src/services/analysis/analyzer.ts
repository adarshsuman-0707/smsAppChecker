import { post } from '@/src/services/api/client';
import { ApiError, type AnalysisResult, type Prediction, type UrlResult } from './types';

const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/** Map the legacy /predict value ("Spam" | "Not Spam" | "ham" | ...) to a Prediction. */
export function parseLegacyPrediction(v: unknown): Prediction {
  if (typeof v !== 'string') throw new ApiError('unexpected', 'The server sent an unexpected response.');
  const s = v.trim().toLowerCase();
  if (s === 'spam') return 'spam';
  if (s === 'not spam' || s === 'ham' || s === 'not_spam') return 'ham';
  throw new ApiError('unexpected', 'The server sent an unexpected response.');
}

export function parseV1(d: any): AnalysisResult {
  const p = typeof d?.prediction === 'string' ? d.prediction.toLowerCase() : '';
  if (p !== 'spam' && p !== 'ham' && p !== 'suspicious') {
    throw new ApiError('unexpected', 'The server sent an unexpected response.');
  }
  const urls: UrlResult[] = Array.isArray(d.urls)
    ? d.urls.map((u: any) => ({
        url: String(u.url ?? ''),
        verdict: u.verdict ?? 'unknown',
        indicators: strArr(u.indicators),
        recommendations: strArr(u.recommendations),
        https: typeof u.https === 'boolean' ? u.https : undefined,
      }))
    : [];
  return {
    prediction: p,
    category: typeof d.category === 'string' ? d.category : null,
    riskScore: typeof d.risk_score === 'number' ? d.risk_score : null,
    confidence: typeof d.confidence === 'number' ? d.confidence : null,
    reasons: strArr(d.reasons),
    indicators: strArr(d.indicators),
    recommendations: strArr(d.recommendations),
    urls,
    language: d.language === 'hi' || d.language === 'en' ? d.language : null,
    modelVersion: String(d.model_version ?? 'unknown'),
    source: 'v1',
  };
}

export async function analyzeMessage(text: string, lang: 'auto' | 'en' | 'hi' = 'auto'): Promise<AnalysisResult> {
  const t = text.trim();
  if (!t) throw new ApiError('bad_request', 'Message cannot be empty.');

  const v1 = await post<any>('/api/v1/analyze/message', { text: t, lang });
  if (v1.status === 200) return parseV1(v1.data);
  if (v1.status === 429 || v1.status === 400 || v1.status === 413) {
    throw new ApiError(v1.status === 429 ? 'rate_limited' : 'bad_request', v1.data?.error?.message ?? 'Request rejected.');
  }

  // v1 not deployed yet (404) -> fall back to the legacy endpoint
  const legacy = await post<any>('/predict', { message: t });
  if (legacy.status !== 200) throw new ApiError('server', 'The spam service is unavailable.');
  return {
    prediction: parseLegacyPrediction(legacy.data?.prediction),
    category: null,
    riskScore: null,
    confidence: null,
    reasons: [],
    indicators: [],
    recommendations: [],
    urls: [],
    language: null,
    modelVersion: 'legacy',
    source: 'legacy',
  };
}

export async function analyzeUrl(url: string): Promise<UrlResult> {
  const u = url.trim();
  if (!u) throw new ApiError('bad_request', 'URL cannot be empty.');
  const r = await post<any>('/api/v1/analyze/url', { url: u });
  if (r.status === 404) throw new ApiError('server', 'URL scanning is not available on this server yet.');
  if (r.status !== 200) throw new ApiError(r.status === 429 ? 'rate_limited' : 'bad_request', r.data?.error?.message ?? 'Request rejected.');
  return {
    url: String(r.data.url ?? u),
    verdict: r.data.verdict ?? 'unknown',
    indicators: strArr(r.data.indicators),
    recommendations: strArr(r.data.recommendations),
    https: typeof r.data.https === 'boolean' ? r.data.https : undefined,
  };
}
