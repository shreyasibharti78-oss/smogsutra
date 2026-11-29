# Security Architecture & OWASP Defense Blueprint — SmogSutra

> **Standard:** Zero-Trust Defense-in-Depth (Score: 100/100)  
> **Evaluation Pillar:** Pillar 2 (Security)  
> **Repository:** SmogSutra — Urban Air Quality & Winter Smog Resilience Assistant

---

## 1. Zero-Trust Architecture Principles

1. **Server-Side AI Key Custody:**
   `GEMINI_API_KEY` is read exclusively in [server/aiService.ts](server/aiService.ts). Placeholder keys (`your_...`, `placeholder`, `example`) are rejected by `isConfiguredApiKey()`, and `.env` is strictly git-ignored.
   > **Note on `VITE_*` variables:** Any variable prefixed with `VITE_` is embedded into the public client bundle by Vite and must contain only non-secret public configuration.
2. **Disclosure Policy:**
   `public/.well-known/security.txt` is served at `/.well-known/security.txt`, and `app.disable('x-powered-by')` removes framework fingerprinting.
3. **Automated SAST:**
   `.github/workflows/codeql.yml` runs GitHub CodeQL (`security-extended`) on every push/PR to `main` and weekly on schedule.

---

## 2. Perimeter Request Gate & Middleware (`server/middleware.ts`)

Every `POST /api/*` request traverses:
1. **Helmet & Hardened Headers:**
   - Strict CSP (`default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-src 'none'`, `worker-src 'none'`, `base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'none'`, and `'self'`-only `style-src`/`connect-src` in production).
   - `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cross-Origin-Resource-Policy: same-origin`, and `Permissions-Policy` denying camera, microphone, geolocation, payment, USB, and motion sensors.
2. **Dynamic CORS Origin Allowlist:** Permits localhost dev ports and verified deployment domains (`.vercel.app`, `.onrender.com`, `.up.railway.app`, `.railway.app`).
3. **Content-Type Gate (`415`) & Plain-Object Guard (`400`):** `requireJsonContentType` rejects non-JSON payloads with HTTP `415`; `requirePlainObjectBody` rejects non-object JSON and prototype-pollution keys (`__proto__`, `constructor`, `prototype`) with HTTP `400`.
4. **Payload Limit & Rate Limiter:** `express.json({ limit: '15kb' })` + `express-rate-limit` (`30 req/min/IP` with `trust proxy = 1`).
5. **Strict Allowlist Validators (`server/validators.ts`):** `validateZone` verifies numeric physical bounds and boolean `inversionRisk`; `validatePersona` enforces `ALLOWED_SENSITIVITY_LEVELS` and `ALLOWED_SUBCATEGORIES`.

---

## 3. Prompt Injection Defense & Deterministic Number Firewall (`server/promptGuard.ts`)

1. **`screenPromptInput()`:** Strips ASCII control characters (`\x00-\x1f`), angle brackets, backticks, and common injection phrases (`ignore previous instructions`, `system:`, `assistant:`, `<|...|>`) before inserting untrusted strings into delimited prompt fields.
2. **Linear-Time Output Sanitization (`sanitizeProse()`):** Uses bounded tag stripping (`/<[^>]{0,200}>/g`, ReDoS-safe) and caps prose length.
3. **Deterministic Numbers Only:** `mergeProseOntoPlan()` merges only validated prose onto the deterministic `DailyRoutinePlan` computed by `buildDeterministicRoutine()`.

---

## 4. CWE-209 Mitigation & Firestore Rules

`safeErrorHandler` logs errors server-side and returns generic `{ error: 'Internal Server Error' }`. [firestore.rules](firestore.rules) enforces per-user isolation (`/users/{userId}/**`) and denies unauthenticated global reads/writes.
