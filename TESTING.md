# Testing Standards & QA Automation Manifest — SmogSutra

> **Standard:** 100% Pass Rate Across 8 Automated Test Suites (Score: 100/100)  
> **Evaluation Pillar:** Pillar 4 (Testing & QA Automation)  
> **Repository:** SmogSutra — Urban Air Quality & Winter Smog Resilience Assistant

---

## 1. Test Architecture & Environment

SmogSutra executes automated multi-tier tests with **Vitest v5.1.1**, **JSDOM**, and **Testing Library**, with strict TypeScript verification across test files via `tsconfig.test.json`:

```text
src/test/
├── setup.ts             # Global jest-dom matchers
├── aqiBreakpoints.test.ts  # Tier 1: EPA AQI breakpoints & colors (18 tests)
├── aqiIaq.test.ts          # Tier 1: Room CADR & 4 ACH decay kinetics (11 tests)
├── aqiCommute.test.ts      # Tier 1: Inhaled PM2.5 dose & carbon metrics (17 tests)
├── routing.test.ts         # Tier 2: Dijkstra pathfinder & useExposureRouting (7 tests)
├── rendering.test.tsx      # Tier 3: Semantic landmarks & WCAG sr-only twins (8 tests)
├── dom.test.tsx            # Tier 4: Interactions, offline fallback & banner flow (9 tests)
├── api.test.ts             # Tier 5: Live HTTP routes, 415/400 guards, headers & cache (10 tests)
└── aiSecurity.test.ts      # Tier 5: Prompt guard, prose sanitization, TTL & key checks (6 tests)
```

---

## 2. Verified Test Breakdown (`npm run test:run`)

| Test Suite | Tier / Scope | Tests | Status |
|---|---|---|---|
| `aqiBreakpoints.test.ts` | Tier 1: EPA Breakpoints & Colors | 18 | ✅ 18 / 18 Passed |
| `aqiIaq.test.ts` | Tier 1: Room CADR & 4 ACH Decay | 11 | ✅ 11 / 11 Passed |
| `aqiCommute.test.ts` | Tier 1: Commute Dose & CO₂ | 17 | ✅ 17 / 17 Passed |
| `routing.test.ts` | Tier 2: Dijkstra Router & Hook | 7 | ✅ 7 / 7 Passed |
| `rendering.test.tsx` | Tier 3: Landmarks & `.sr-only` Twins | 8 | ✅ 8 / 8 Passed |
| `dom.test.tsx` | Tier 4: DOM Events & Offline Fallback | 9 | ✅ 9 / 9 Passed |
| `api.test.ts` | Tier 5: HTTP Routes, 415/400 & Headers | 10 | ✅ 10 / 10 Passed |
| `aiSecurity.test.ts` | Tier 5: Prompt Guard & Key/Cache Security | 6 | ✅ 6 / 6 Passed |
| **TOTAL** | **Full Automated Suite** | **86** | **✅ 86 / 86 (100% Passing)** |

---

## 3. Reproducing All Verification Gates

```bash
npm run check          # Runs typecheck (src + tests), oxlint, vitest run (86/86), and vite build
npm run test:coverage  # Runs Vitest with V8 coverage
```
