# DEVELOPMENT PROGRESS

**Last updated:** 2026-12-15
**Status:** Phase 1 done. Backend v1 (partial) and Frontend core (Phases 2-6 partial) implemented locally, **not committed, not deployed**.

## Verified results
| Check | Result |
|---|---|
| Backend `pytest` (17 tests) | 17 passed (Python 3.15, sklearn 1.10 in a scratch venv; production pins sklearn 1.3.2 to match the pickles) |
| Frontend `tsc --noEmit` | clean |
| Frontend `jest` (4 suites, 16 tests) | 16 passed |
| `expo export --platform android` | bundle builds |
| **Not tested** | Real device, native SMS listener on RN 0.76, live Render deployment of the new backend, UI visual check |

## Backend (`SMSSPAMBACKEND/smsSpam`, local changes only)
- `flask_api.py` rewritten: legacy `POST /predict` unchanged in success shape (`Spam` / `Not Spam`) but now returns **400/413/429/500** with `{"error":{code,message}}` instead of HTTP 200 + exception text.
- Stopwords cached (was re-read per word), no NLTK download at start when bundled data exists, debug off by default, in-memory per-IP rate limit (`RATE_LIMIT_PER_MIN`, default 60; per-process only), CORS origins configurable (`CORS_ORIGINS`), 64 KB body cap, 2000-char message cap, message text never logged.
- New: `POST /api/v1/analyze/message`, `/analyze/batch`, `/analyze/url`, `GET /api/v1/health`.
- `rules.py`: explainable rules for OTP, KYC, UPI, banking, lottery, job, investment, loan, delivery, impersonation + urgency/fee/call signals; English, Hindi and Hinglish patterns; reasons/recommendations in en/hi; India cybercrime (1930, cybercrime.gov.in) guidance.
- `urls.py`: static URL indicators (IP host, shorteners, punycode, risky TLD, brand look-alike, `@`, non-HTTPS, odd schemes). **Never fetches URLs** (no SSRF). Never returns `safe`; no findings → `unknown`.
- `risk_score` = heuristic (rule weights + model flag), labelled `risk_score_method: "heuristic"`; `confidence` is always `null` (Naive Bayes is uncalibrated).
- Added `requirements.txt` (UTF-8, pinned sklearn 1.3.2), `requirements-dev.txt`, `Procfile` (gunicorn), `.gitignore`, `tests/test_api.py`.
- **Render:** set start command `gunicorn flask_api:app` and Python ≤ 3.12 (sklearn 1.3.2 has no wheels for newer Python).

## Frontend (this repo)
- Routing: root gate → `/onboarding` (privacy disclosure + consent) → tabs **Home / Messages / Scan / Settings**; `/message/[id]` details. Removed template `explore.tsx` and old `spam.tsx` (its logic moved to `src/services/sms`).
- `src/services`: `api/client` (cold-start 60 s timeout, retry, typed errors), `analysis/analyzer` (v1 → legacy fallback, maps `"Not Spam"`, validates shape), `storage/scanStore` (AsyncStorage, dedupe, cap 500), `stats` (documented security score, null when no data), `categories`, `settings`, `sms/SmsProvider` + `monitor` (opt-in, stops on toggle-off).
- `src/design` + `src/ui`: tokens (light/dark), Card, Button, Input, Badge, Chip, EmptyState, ErrorState, BarChart.
- Dashboard shows only real stored data. Messages: search, category filter, sort, favourite, delete, details.
- `app.json`: permissions reduced to `RECEIVE_SMS` (we never read the inbox). Backend URL via `EXPO_PUBLIC_API_URL`.
- Dependencies: **added** `@react-native-async-storage/async-storage`; **removed** `react-native-sms-retriever`, `react-native-push-notification`, `react-native-webview`, `@types/react-native`. Fixed template type error in `components/ui/IconSymbol.tsx`.

## Not done yet (honest list)
- Phases 7-15: QR / screenshot scanner, AI assistant, fraud numbers, reports/PDF, PIN/biometric/encryption, share-to-scan, academy/quiz, notifications, i18n (Hindi UI), auth/JWT, Postgres, OpenAPI.
- Local history is plain AsyncStorage (not encrypted, not SQLite as originally planned).
- Spam alert is an in-app Alert only (no system notification); SMS monitoring needs a dev/production build and a physical-device test; Play Store SMS-permission policy still unresolved.
- Model not evaluated or retrained; Hindi/Hinglish accuracy unmeasured (rules, not ML, cover them).
- `app.json` `scheme`, icons, and the unused template components (`HelloWave`, `ParallaxScrollView`, `Collapsible`, …) still present.

## Next steps
1. Push backend to GitHub only after review (Render auto-deploys), then test the app against it.
2. Build a dev client (`eas build --profile development --platform android`) and test SMS on a device.
3. Phase 7+ per IMPLEMENTATION_ROADMAP.md.
