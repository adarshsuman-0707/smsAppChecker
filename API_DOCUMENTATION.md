# API DOCUMENTATION

Base (current): `https://smsspam-a9ln.onrender.com`
Base (proposed): `${EXPO_PUBLIC_API_URL}/api/v1`

## 1. Existing — verified from `flask_api.py` `[exists]`

### POST /predict
```json
// request
{ "message": "string" }
// response
{ "prediction": "Spam" }      // or "Not Spam"
// on server exception: HTTP 200 {"error": "<python exception text>"}
```
Model: TF-IDF(3000) + MultinomialNB, English UCI data. No auth, no rate limit, no input validation, CORS open. `predict_proba` is available server-side but uncalibrated and not returned.

## 1b. Implemented locally (not yet deployed): `/api/v1/analyze/{message,batch,url}`, `/api/v1/health`
Request fields: message → `{text, lang?: "auto|en|hi"}`; url → `{url}`; batch → `{items:[{id,text}]}` (≤50). Errors: `{"error":{"code","message"}}` with 400/413/429/500. Message response includes `risk_score_method:"heuristic"`, `confidence:null`, `model:{label,raw_score,calibrated:false}`, `urls[]`, `language`. URL response never returns `safe`. See `SMSSPAMBACKEND/smsSpam/tests/test_api.py` for examples.

## 2. Proposed v1 — remaining endpoints **not implemented** (auth, history, fraud, assistant, analytics, feedback)

Common: `Authorization: Bearer <access>`; errors `{ "error": { "code": "string", "message": "string" } }`; all bodies JSON; message text never logged.

### Auth
| Endpoint | Request | Response |
|---|---|---|
| POST /auth/register | `{email, password}` | `201 {user_id}` |
| POST /auth/login | `{email, password}` | `{access_token, refresh_token, expires_in}` |
| POST /auth/refresh | `{refresh_token}` | new pair (old refresh invalidated — rotation) |
| DELETE /users/me | — | `202` (data deletion request) |

### Analyze
| Endpoint | Request | Response |
|---|---|---|
| POST /analyze/message | `{text, sender?, lang?, consent: true}` | AnalysisResult |
| POST /analyze/url | `{url}` | `{verdict:'safe|suspicious|dangerous|unknown', indicators[], recommendations[], model_version}` |
| POST /analyze/image | multipart `file` (≤5 MB, jpeg/png) | AnalysisResult (only if server OCR is used; app default is on-device OCR) |
| POST /analyze/batch | `{items:[{id,text}]}` ≤50 | `{results:[{id, …}]}` |

**AnalysisResult**
```json
{ "prediction": "spam|ham|suspicious",
  "category": "phishing|upi_scam|banking_fraud|kyc_fraud|lottery|job|investment|loan|delivery|suspicious_link|impersonation|null",
  "risk_score": 0-100 | null,
  "confidence": 0.0-1.0 | null,
  "reasons": [], "indicators": [], "recommendations": [],
  "model_version": "string" }
```
`risk_score`/`confidence` MUST be `null` unless produced by a calibrated model. Client hides null fields.

### History / Fraud / Assistant / Analytics / Feedback / Health
| Endpoint | Notes |
|---|---|
| GET /history?cursor=&limit= · GET/DELETE /history/{id} | Opt-in sync only |
| POST /fraud-reports `{number, category, description?, evidence_url?}` · GET /fraud-reports?number= | Status `unverified|reviewed|verified|disputed`; `POST /fraud-reports/{id}/dispute` |
| POST /assistant/chat `{messages[], lang, consent:true}` | `{reply, fallback:boolean}`; provider keys server-side |
| GET /analytics/overview · /analytics/trends?range=7d|30d | Aggregates from stored records |
| POST /feedback `{scan_ref?, expected, comment?}` | No message text unless user attaches it |
| GET /health | `{status, model_version, uptime}` |

## 3. Client compatibility rules
1. Try v1; on 404/network-to-v1 fall back to `/predict`.
2. Timeout 60 s on first call (Render cold start), 15 s afterwards; one retry.
3. Validate response shape; unknown shape → "unexpected response" error, not "cannot connect".

## 4. Backend changes required (`SMSSPAMBACKEND/smsSpam`)
First: fix `/predict` to return proper HTTP 4xx/5xx + validation, cache stopwords set, remove debug, add Procfile/gunicorn. Then add Blueprints + versioned routes; return calibrated `predict_proba` if available; keep `/predict`; JWT; flask-limiter; SSRF-safe URL fetcher; OpenAPI; pytest; Alembic + PostgreSQL; evaluation script (precision/recall/F1/confusion matrix, Hindi/Hinglish splits).
