export type Prediction = 'spam' | 'suspicious' | 'ham';

export type UrlVerdict = 'safe' | 'suspicious' | 'dangerous' | 'unknown';

export interface UrlResult {
  url: string;
  verdict: UrlVerdict;
  indicators: string[];
  recommendations: string[];
  https?: boolean;
}

/** Fields the server did not supply are null / empty; the UI must hide them (never invent values). */
export interface AnalysisResult {
  prediction: Prediction;
  category: string | null;
  riskScore: number | null;
  /** Always null unless the backend returns a calibrated value. */
  confidence: number | null;
  reasons: string[];
  indicators: string[];
  recommendations: string[];
  urls: UrlResult[];
  language: 'en' | 'hi' | null;
  modelVersion: string;
  /** 'v1' = /api/v1/analyze/message, 'legacy' = /predict fallback. */
  source: 'v1' | 'legacy';
}

export class ApiError extends Error {
  constructor(
    public kind: 'network' | 'timeout' | 'rate_limited' | 'bad_request' | 'server' | 'unexpected',
    message: string,
  ) {
    super(message);
  }
}
