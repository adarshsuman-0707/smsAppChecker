# IMPLEMENTATION ROADMAP

Legend: **FE** = this repo; **BE** = separate backend repo (not available — items marked BE are *specified here, not implemented*). Each phase ends with: changed files, features, deps, tests run/passed/failed, remaining issues, docs updated (recorded in `DEVELOPMENT_PROGRESS.md`).

| Phase | Scope | Exit criteria |
|---|---|---|
| **1 Audit & architecture** | Docs: PROJECT_AUDIT, ARCHITECTURE, ROADMAP, API_DOCUMENTATION, PROGRESS | ✅ done |
| **2 Design system** | tokens, theme provider (light/dark/system), Button, Card, Input, Badge, EmptyState, Skeleton, ErrorState | Components render; unit tests pass |
| **3 Navigation + shell** | Route restructure, 5 tabs, onboarding/consent/permission-explanation routes, remove dead routes, fix Home CTA | `tsc` clean; navigation test; no dead buttons |
| **4 Dashboard & analytics (local)** | SQLite + migrations, `scans` table, aggregate queries, security score, charts | Numbers derive only from DB; empty states when no data |
| **5 Smart SMS manager** | Inbox list, categories (rule-based local classifier for OTP/bank/promo, labelled as heuristic), search/filter/sort/favourite/delete, details | Works from stored scans |
| **6 Advanced detection** | `Analyzer` w/ v1→legacy→offline fallback, result screen, reasons/indicators when supplied, hi/en | Legacy `/predict` still works; no invented fields |
| **7 URL & QR** | URL scanner (client heuristics + BE call), QR via expo-camera, shortener/homograph checks | Tested on device |
| **8 AI assistant** | Chat UI, history, suggestions, consent gate, offline static fallback | BE endpoint required |
| **9 Fraud numbers** | Validation (libphonenumber-js), lookup/report UI, "unverified" wording, dispute | BE endpoints required |
| **10 Reports/history** | Daily/weekly/monthly, PDF export/share | Real data only |
| **11 Privacy center** | PIN + biometric (expo-local-authentication), SecureStore, encrypted DB key, export/clear/delete account, policy/terms | Lock works across background/foreground |
| **12 Android native** | `SmsProvider` impl, fix manifest permissions, default-SMS-role investigation, share intent, Play declaration prep | Verified on physical device |
| **13 Backend integration** | JWT client w/ refresh, history sync (opt-in), BE repo work: blueprints, Postgres, Alembic, OpenAPI | BE repo access |
| **14 Testing & optimisation** | Jest + RNTL, pytest, device matrix, offline/backend-down/cold-start cases | CI green |
| **15 Release** | eas.json profiles, env, icons, privacy policy URL, Data Safety form, versioning | Signed AAB |

## Dependencies to add (planned, verify each against SDK 52 before install)
`expo-sqlite`, `expo-secure-store`, `expo-local-authentication`, `expo-camera`, `expo-notifications`, `expo-localization`, `i18n-js`, `react-native-svg`, `expo-print`, `expo-sharing`, `expo-image-picker`, `libphonenumber-js`, `@react-native-async-storage/async-storage`, `@testing-library/react-native`, an on-device OCR module.
**To remove:** `react-native-sms-retriever`, `react-native-push-notification`, `react-native-webview`, `@types/react-native`.

## Risks
1. Play SMS-permission rejection (see audit §7) → manual/share path is primary.
2. Unmaintained SMS listener on RN 0.76 New Arch → device test early (Phase 3 spike).
3. On-device OCR/offline model need native modules → dev-build only.
4. Render free-tier cold start → loading UX + retry.
5. Backend repo unavailable → Modules 3(server part), 4, 6, 8 cannot be completed end-to-end by FE alone.
