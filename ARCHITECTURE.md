# ARCHITECTURE — Target Design

Status: **proposal** (Phase 1). Nothing below except the items marked `[exists]` is implemented.

## 1. System context

```
 Android app (Expo dev build, TS)                         Flask backend (SMSSPAMBACKEND/smsSpam, Render)
┌──────────────────────────────────┐   HTTPS + JWT        ┌───────────────────────────────────────────┐
│ UI (expo-router, design system)  │ ───────────────────▶ │ /api/v1  Blueprints                       │
│ Features (dashboard, inbox, …)   │                      │  auth · analyze · history · fraud · chat  │
│ Services (api, sms, storage, ocr)│ ◀─────────────────── │  analytics · feedback · health            │
│ Local DB (SQLite, encrypted)     │                      │ Services → Repositories → PostgreSQL      │
└──────────────────────────────────┘                      │ Model service [exists: /predict]          │
                                                          └───────────────────────────────────────────┘
```

## 2. Frontend folder structure (target)

```
app/                      routes only (thin; no business logic)
  _layout.tsx
  index.tsx               redirect: onboarding | lock | tabs
  (onboarding)/           welcome, onboarding, permission-explanation
  (tabs)/                 index(Home) messages scan assistant profile
  message/[id].tsx  analysis/[id].tsx  url-scanner.tsx  qr-scanner.tsx
  screenshot-scanner.tsx  fraud/{check,report}.tsx  reports/…  academy/…  quiz/…
  notifications.tsx  privacy.tsx  settings.tsx  about.tsx  help.tsx
src/
  design/      tokens.ts (colors, spacing, radii, type), theme provider
  ui/          Button, Card, Input, Badge, BottomSheet, Modal, EmptyState,
               Skeleton, ErrorState, Chart, RiskGauge
  features/    <feature>/{components,hooks,service}.ts
  services/
    api/       client.ts (axios, baseURL from env, timeout, retry, auth refresh), endpoints.ts
    sms/       SmsProvider.ts (interface), AndroidListenerProvider.ts, NullProvider.ts
    storage/   db.ts (SQLite), migrations/, secureStore.ts
    analysis/  analyzer.ts (remote → offline fallback), types.ts
    security/  appLock.ts (PIN/biometric), crypto.ts
  i18n/        en.json hi.json
  config/      env.ts (EXPO_PUBLIC_API_URL …)
```
Existing `components/`, `hooks/`, `constants/` stay until migrated; `@/` alias already maps to repo root.

## 3. Key abstractions

**SmsProvider** (isolates the restricted-permission code):
```ts
interface SmsProvider {
  readonly available: boolean;
  requestAccess(): Promise<'granted'|'denied'|'unsupported'>;
  subscribe(cb: (m: {id:string; sender:string; body:string; receivedAt:number}) => void): () => void;
}
```
Implementations: `AndroidListenerProvider` (wraps current library, opt-in), `NullProvider` (default for Play-safe build). On loss of access the provider unsubscribes immediately.

**Analyzer**: `analyze(text) → AnalysisResult`. Tries `POST /api/v1/analyze/message`; if backend v1 is absent falls back to legacy `/predict` and maps `{prediction}` → `{prediction, category:null, risk_score:null, confidence:null, model_version:'legacy'}`; if offline, optional on-device heuristic (clearly labelled "basic"). **Fields the server did not supply stay `null` and the UI hides them** — no invented confidence.

**AnalysisResult** (target contract; fields nullable until backend supports):
```ts
{ prediction:'spam'|'ham'|'suspicious'; category:string|null; risk_score:number|null;
  confidence:number|null; reasons:string[]; indicators:string[]; recommendations:string[];
  model_version:string }
```

## 4. Local data model (SQLite, sensitive columns encrypted; key in SecureStore)

| Table | Columns |
|---|---|
| `scans` | id, source(`sms|manual|share|qr|image`), sender, body_enc, prediction, category, risk_score, confidence, model_version, created_at, favourite, deleted |
| `url_scans` | id, url, verdict, indicators_json, created_at |
| `fraud_lookups` | id, number_norm, result_json, created_at |
| `chat_messages` | id, role, content_enc, created_at |
| `notifications` | id, type, title, body, read, created_at |
| `quiz_results` | id, quiz_id, score, total, created_at |
| `settings` | key, value |

Dashboard/analytics are **SQL aggregates over `scans`** (no fabricated numbers).

### Security score (documented, deterministic)
`score = 100 − min(60, 4·spam_7d + 8·dangerous_url_7d) − (permissions_missing?5:0) − (app_lock_off?10:0) − (no_scan_in_7d?10:0)`, clamped 0–100. Formula and weights shown in-app under "How is this calculated?".

## 5. Backend (target; evolves existing `SMSSPAMBACKEND/smsSpam`)
Existing model is TF-IDF + MultinomialNB (English only). Plan: keep it as `model_version: "v1-nb"` baseline; add a rule/regex layer (URLs, urgency, UPI/KYC/OTP keywords, Hindi/Hinglish lexicon) for category + reasons; evaluate; only then consider retraining on a curated Indian dataset. Rules-based `reasons` are real (derived from matched rules); `confidence` stays null until calibrated.


Flask app factory; Blueprints: `auth, analyze, history, fraud, assistant, analytics, feedback, health`. Layers: `api/` (validation with pydantic/marshmallow) → `services/` → `repositories/` → SQLAlchemy + Alembic (PostgreSQL). Cross-cutting: JWT (access 15 min + rotating refresh), flask-limiter, structured JSON logs without message bodies, central error handler, OpenAPI via flask-smorest/apispec, pytest.
- `/predict` kept unchanged (legacy).
- URL analysis: allow-list schemes, resolve DNS and reject private/loopback/link-local IPs (SSRF), cap redirects & size & time, never return fetched content.
- Assistant: provider adapter (env-selected), server-side keys only, requires explicit user consent flag per request, static fallback answers if provider is down.
- Fraud reports: stored as `reported`, status `unverified → reviewed → verified/disputed`; UI wording never says "fraudster", only "reported N times (unverified)".

## 6. Navigation

Bottom tabs: **Home · Messages · Scan · Assistant · Profile**. Scan tab = hub for manual / URL / QR / screenshot / fraud number. Gate order at launch: onboarding done? → consent given? → app lock → tabs.

## 7. Cross-cutting decisions

| Topic | Decision |
|---|---|
| Config | `EXPO_PUBLIC_API_URL` via env; no secrets in app |
| i18n | `i18n-js`/`expo-localization`, en + hi |
| Theme | Tokens in `src/design`, system/light/dark |
| OCR | On-device only (ML Kit via dev-build module; verify Expo SDK 52 compatibility before committing) |
| QR | `expo-camera` barcode scanning |
| Share-to-scan | Android intent filter via config plugin / `expo-sharing` receive library — to be validated |
| Charts | `react-native-svg` based small chart component (avoid heavy lib) |
| PDF | `expo-print` + `expo-sharing` |
| Notifications | `expo-notifications` (replace `react-native-push-notification`) |
| Offline model | Phase-6 investigation (TFLite vs. keyword/regex heuristic) — decide by measured accuracy |
| Telemetry | None by default; never include message text in logs/crash reports |
