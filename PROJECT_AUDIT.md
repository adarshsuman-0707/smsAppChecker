# PROJECT AUDIT — smsSpamapp (Phase 1)

Audit date: 2026-12-14. Frontend = this repo. Backend = `SMSSPAMBACKEND/smsSpam/` (nested git repo, origin `github.com/adarshsuman-0707/smsSpam`, untracked by the frontend repo). Both audited from actual files.

## 1. Inventory

| Area | Finding |
|---|---|
| Framework | Expo SDK 52, React Native 0.76, `newArchEnabled: true`, expo-router 4 (typed routes on) |
| Language | TS/TSX, `strict: true` |
| Managed workflow | No `android/` or `ios/` folder → managed (CNG). Native SMS module needs a **dev build** (`expo-dev-client` is installed) |
| `node_modules` | Not installed in this checkout → **no tests/typecheck have been run yet** |
| Tests | Only 1 snapshot test (`ThemedText`). No tests for screens, API or navigation |
| Lint | `expo lint` script exists, no ESLint config file in repo |
| CI / env config | None. Backend URL hardcoded in `spam.tsx`. `.gitignore` only ignores `.env*.local` |

## 2. Screens actually implemented

| Route | File | State |
|---|---|---|
| Root stack | `app/_layout.tsx` | Fonts, theme, Stack. Registers `Explore` screen that has **no file** |
| Welcome | inside `app/(tabs)/_layout.tsx` | Implemented as `useState` gate *inside the tab layout* (resets every app start; not a real route) |
| Home | `app/(tabs)/index.tsx` | Static marketing/intro. No data |
| Explore | `app/(tabs)/explore.tsx` | Static text, mostly leftover Expo template copy |
| Spam | `app/(tabs)/spam.tsx` | **All real functionality**: permission, SMS listener, API call, lists, manual check |
| 404 | `app/+not-found.tsx` | Template |

Everything the master prompt lists beyond these (dashboard, inbox, URL/QR/screenshot scanners, chat, fraud numbers, reports, academy, quiz, notifications, privacy center, settings, profile, auth) **does not exist**.

## 3. SMS pipeline (spam.tsx)

- Permissions requested at runtime: `RECEIVE_SMS`, `READ_SMS` via `PermissionsAndroid.requestMultiple`.
- `app.json` declares 4 permissions: `RECEIVE_SMS`, `READ_SMS`, `SMS_RECEIVE`, `SMS_READ`. **`SMS_RECEIVE` / `SMS_READ` are not real Android permissions** → remove.
- Listener: `react-native-android-sms-listener@0.8.0` (`SmsListener.addListener`). Foreground-only: JS listener works while app process/JS runtime is alive; no headless/background task is configured. Library is old/unmaintained — **must be verified on a physical device with RN 0.76 / New Architecture** before depending on it.
- On each SMS: prepended to `smsList` → `axios.post(BACKEND/predict, {message})` → if `prediction.toLowerCase()==='spam'` prepended to `spamList`.
- All state is in-memory. Nothing persisted. No dedupe, no timestamp, no sender captured (`message.originatingAddress` / `timestamp` are available from the library but ignored).
- The full raw SMS body is sent to a third-party-hosted server with **no disclosure / consent screen** → Play-policy and privacy issue.

## 4. Bugs and defects found

| # | Severity | File | Issue |
|---|---|---|---|
| 1 | High | `spam.tsx` | `let subscription` re-declared each render → cleanup `subscription.remove()` in `useEffect` closure may reference stale/undefined value. Use `useRef` |
| 2 | High | `spam.tsx` | No alert/notification on spam although README promises one |
| 3 | High | `app.json` | Invalid permissions `SMS_RECEIVE`, `SMS_READ` |
| 4 | High | `spam.tsx` + backend | Backend returns HTTP 200 with `{error}` on failure; client does `prediction.toLowerCase()` on undefined → misleading "cannot connect" error |
| 5 | Medium | `spam.tsx` | `let body="s"` module-level-in-render variable and debug `<Text>{body} show your actual mssg pass</Text>` left in UI |
| 6 | Medium | `spam.tsx` | `backgroundColor: 'res'` invalid color |
| 7 | Medium | `spam.tsx` | 178 lines of dead commented-out code (old `react-native-sms-retriever` version). `SmsRetriever` only reads the one-time-consent/hash SMS, not general inbox |
| 8 | Medium | `index.tsx` | CTA does `navigation.navigate('explore')` (untyped) — should open Spam tab; `useNavigation()` untyped → TS error likely under strict |
| 9 | Medium | `_layout.tsx` (root) | `<Stack.Screen name="Explore" />` points to non-existent route |
| 10 | Medium | `(tabs)/_layout.tsx` | Welcome gate in tab layout: reappears every launch, hooks run conditionally-adjacent (early return after hooks is OK but design is wrong) |
| 11 | Medium | `explore.tsx` | Content describes features that do not exist ("Check Spam button", "@2x images", web support) |
| 12 | Medium | `spam.tsx` | Render-time key=`idx` on prepended lists → re-keying on every insert |
| 13 | Low | `spam.tsx` | `export default function App` in a tab route; component naming |
| 14 | Low | many | `TabBarBackground`/`HapticTab` iOS-oriented template pieces used on an Android-first app |
| 15 | Low | `app.json` | `"owner": "adasuman", ` trailing whitespace; `web.output: static` irrelevant to a SMS app |
| 16 | Info | `spam.tsx` | Render free-tier cold start (~30–60 s) is not handled: no timeout, no loading state, no retry |

## 5. Dependencies

| Package | Status |
|---|---|
| `react-native-android-sms-listener` | **Used.** Old; verify on device |
| `axios` | Used |
| `react-native-sms-retriever` | **Unused** (only in commented code) → remove |
| `react-native-push-notification` | **Unused**, and not Expo-compatible without native config → replace with `expo-notifications` |
| `react-native-webview` | Unused |
| `expo-web-browser`, `expo-linking`, `expo-constants` | Used by template components only |
| `@types/react-native` | Obsolete (RN ships its own types) |
| `react-native-web`, `react-dom` | Not needed for Android-only product (can stay for now) |

## 6. Backend audit (SMSSPAMBACKEND/smsSpam)

| Item | Finding |
|---|---|
| Files | `flask_api.py` (prod), `app1.py` (Streamlit demo, hardcoded `e:/...` paths), `streamlit_app.py`, `model.pkl`, `vectorizer.pkl`, `UCI SMS Spam.ipynb`, `content/SMSSpamCollection`, `nltk_data/` (~100 MB committed), `requirements.txt` |
| **Model** | `sklearn.naive_bayes.MultinomialNB` + `TfidfVectorizer` (3000 features). **It is classical ML, NOT deep learning** (README/app text saying "deep learning" is inaccurate) |
| Training data | UCI SMS Spam Collection, 5,574 English messages (2005-era UK/SG). **No Hindi, Hinglish, UPI/KYC/banking-fraud, phishing-URL data** → poor expected performance on Indian scams; must be benchmarked, not assumed |
| Probabilities | `predict_proba` exists, but Naive Bayes probabilities are notoriously over-confident/uncalibrated → needs calibration (e.g. `CalibratedClassifierCV`) before showing "confidence" |
| Contract (actual) | `POST /predict {"message"}` → `{"prediction": "Spam" \| "Not Spam"}`. (Not `"ham"` — client works only because it compares `toLowerCase()==='spam'`; "Not Spam" is treated as safe) |
| Errors | Exceptions return **HTTP 200** `{"error": "..."}` — client then does `response.data.prediction.toLowerCase()` on `undefined` → TypeError shown as "cannot connect" |
| Debug | `app.run(debug=True)` in `__main__` (OK only locally; Procfile/gunicorn command not in repo) |
| Performance | `stopwords.words('english')` re-read for **every word** → very slow; NLTK downloads on every start (slow cold start on Render) |
| Preprocessing | strips digits and punctuation → destroys signals (URLs, phone numbers, amounts, `₹`) useful for Indian scams |
| Security | `CORS(app)` open to all; no auth, no rate limit, no input validation/length cap, pickle loaded from repo (OK if trusted); no tests |
| Ops | `requirements.txt` is UTF-16 encoded (can break some tooling), no `Procfile`/`runtime.txt`; sklearn pinned 1.3.2 (local env has a version mismatch warning); 100 MB `nltk_data` and datasets inside git |
| Language | No language detection |

**Honest ML status:** no metrics exist in the repo besides whatever the notebook prints; a proper evaluation (precision/recall/F1/confusion matrix, Hindi/Hinglish/Indian-fraud splits) is Phase-6 work.

## 7. Play Store / policy risk (critical for roadmap)

- `READ_SMS` / `RECEIVE_SMS` are *restricted permissions*. Play only allows them for apps that are the **default SMS/Dialer/Assistant handler**, or under narrow exceptions that require a Permissions Declaration Form and approval. A spam *checker* that is not the default SMS app is **likely to be rejected** unless an exception is granted. Do not assume approval.
- Plan therefore: (a) isolate SMS behind `SmsProvider` interface, (b) ship policy-safe **manual scan / share-to-scan / notification-listener-free** path as the default, (c) keep listener as an opt-in, side-loaded/internal build feature until policy status is confirmed.
- Prominent in-app disclosure + consent is required before sending any message text to the backend.

## 8. What can be preserved

Theme hooks, `ThemedText/ThemedView`, `ParallaxScrollView`, `Collapsible`, `IconSymbol`, the `/predict` call shape, the permission + listener logic (to be moved into a service), assets. The existing `/predict` call must remain working as the fallback API (backward compatible).

## 9. Open questions (need the owner)

1. ~~Backend repo?~~ Found at `SMSSPAMBACKEND/smsSpam`. Question now: may I modify it, and where is it deployed/redeployed from (Render auto-deploy from GitHub `main`/`master`)? Changes there go live on push.
2. Is Play Store distribution the goal, or APK/internal distribution?
3. Which threat-intel provider / AI provider is authorised (Google Safe Browsing, VirusTotal, Claude API, etc.) and who holds the keys?
4. Is the backend allowed to store user data (PostgreSQL) — requires privacy policy and hosting decision beyond Render free tier?
