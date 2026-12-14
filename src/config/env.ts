/** Environment-based config. Override with EXPO_PUBLIC_API_URL (e.g. in .env.local). */
export const API_BASE_URL: string = (
  process.env.EXPO_PUBLIC_API_URL ?? 'https://smsspam-a9ln.onrender.com'
).replace(/\/+$/, '');

/** First request may hit a cold Render instance (30-60 s). */
export const FIRST_REQUEST_TIMEOUT_MS = 60_000;
export const REQUEST_TIMEOUT_MS = 20_000;
