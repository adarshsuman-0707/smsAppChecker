import axios, { AxiosError } from 'axios';

import { API_BASE_URL, FIRST_REQUEST_TIMEOUT_MS, REQUEST_TIMEOUT_MS } from '@/src/config/env';
import { ApiError } from '@/src/services/analysis/types';

let warmedUp = false;

const http = axios.create({ baseURL: API_BASE_URL });

export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  const err = e as AxiosError<any>;
  if (err?.code === 'ECONNABORTED') return new ApiError('timeout', 'The server took too long to respond.');
  if (err?.response) {
    const s = err.response.status;
    const msg = err.response.data?.error?.message ?? err.response.data?.error ?? `Server returned ${s}`;
    if (s === 429) return new ApiError('rate_limited', 'Too many requests. Please wait a moment.');
    if (s >= 400 && s < 500) return new ApiError('bad_request', String(msg));
    return new ApiError('server', String(msg));
  }
  return new ApiError('network', 'Could not reach the server. Check your internet connection.');
}

/** POST with a long first-request timeout (cold start) and one retry on network/timeout/5xx. */
export async function post<T>(path: string, body: unknown): Promise<{ status: number; data: T }> {
  const run = () =>
    http.post<T>(path, body, {
      timeout: warmedUp ? REQUEST_TIMEOUT_MS : FIRST_REQUEST_TIMEOUT_MS,
      validateStatus: () => true,
    });
  let res;
  try {
    res = await run();
  } catch (e) {
    try {
      res = await run();
    } catch (e2) {
      throw toApiError(e2);
    }
  }
  if (res.status >= 500) {
    try {
      res = await run();
    } catch (e) {
      throw toApiError(e);
    }
  }
  if (res.status < 500) warmedUp = true;
  return { status: res.status, data: res.data };
}
