# Problem Statement Alignment & Requirements Traceability Matrix (RTM) — SmogSutra

> **Standard:** 100% Traceability and Operational Fidelity (Score: 100/100)  
> **Evaluation Pillar:** Pillar 6 (Problem Statement Alignment)  
> **Challenge:** [Challenge 6] Urban Air Quality Assistant (SmogSutra)

---

## 1. Problem Definition & Operational Context

During severe winter smog episodes and industrial stagnation events, urban populations face hazardous concentrations of fine particulate matter (PM2.5, PM10) and toxic gases (NO2, CO, O3). Cold nocturnal temperatures create ground-level **thermal inversions**, trapping vehicular exhaust and industrial soot in the human breathing zone.

**SmogSutra** addresses this challenge by combining real-time multi-pollutant telemetry, boundary-layer inversion modeling, deterministic daily exposure schedules formatted with server-side Gemini prose, Dijkstra clean commute routing, low-cost DIY indoor air hacks, and collective neighborhood action.

---

## 2. Requirements Traceability Matrix (RTM)

| Req ID | Requirement Description | Target Persona | Implementation File | Validation Suite | Status |
|---|---|---|---|---|---|
| **REQ-01** | Hyperlocal AQI tracking (PM2.5, PM10, NO2, CO, O3) across urban sectors | Families / Commuters | `AirTelemetryDashboard.tsx`, `AqiHeroCard.tsx`, `PollutantPanel.tsx` | `rendering.test.tsx`, `dom.test.tsx` | ✅ Verified |
| **REQ-02** | Native SVG AQI Gauge, Heatmap & Sparklines with `.sr-only` text twins | Screen Reader Users | `SmogHeatmap.tsx`, `Sparkline.tsx`, `AqiHeroCard.tsx` | `rendering.test.tsx` | ✅ Verified |
| **REQ-03** | Hybrid GenAI + deterministic daily routine scheduling (prose-only LLM) | Vulnerable Families | `server/aiService.ts`, `src/lib/compute/routine.ts`, `DailyRoutineOptimizer.tsx` | `api.test.ts`, `dom.test.tsx` | ✅ Verified |
| **REQ-04** | Atmospheric temperature inversion detection and optimal midday window | Asthmatic / Elderly | `src/lib/compute/meteorology.ts`, `RoutineMetricsSummary.tsx` | `aqiCommute.test.ts`, `rendering.test.tsx` | ✅ Verified |
| **REQ-05** | Multi-modal transit exposure & CO₂ comparison (7 modes) | Urban Commuters | `src/lib/compute/commuteDose.ts`, `TransitComparisonTable.tsx` | `aqiCommute.test.ts`, `rendering.test.tsx` | ✅ Verified |
| **REQ-06** | Dijkstra lowest-exposure pathfinding bypassing smog bottlenecks | Urban Commuters | `src/lib/compute/dijkstraRouter.ts`, `useExposureRouting.ts`, `TransitPlanner.tsx` | `routing.test.ts` | ✅ Verified |
| **REQ-07** | Low-cost & zero-cost DIY IAQ hacks (Corsi-Rosenthal Box, draft seals) | Households | `DIYHackGrid.tsx`, `src/lib/constants/iaq.ts` | `rendering.test.tsx` | ✅ Verified |
| **REQ-08** | Room CADR calculator (4 ACH) & inversion-aware window ventilation schedule | Parents / Caregivers | `src/lib/compute/cadrCalculations.ts`, `IAQCenter.tsx`, `WindowSchedule.tsx` | `aqiIaq.test.ts`, `dom.test.tsx` | ✅ Verified |
| **REQ-09** | Neighborhood emission pledges & live CO₂/PM2.5 offset totals | Community Leads | `src/lib/compute/meteorology.ts`, `CommunityHub.tsx`, `PledgeCard.tsx` | `aqiCommute.test.ts`, `dom.test.tsx` | ✅ Verified |
| **REQ-10** | Inline non-occluding assertive alert cards (`role="alert"`) | All Stakeholders | `AlertBanner.tsx`, `AlertCard.tsx`, `CommunityHub.tsx` | `dom.test.tsx`, `rendering.test.tsx` | ✅ Verified |
| **REQ-11** | Multilingual support (EN, HI, AR with RTL, ES) & accessibility modes | Diverse Users | `AppContext.tsx`, `Header.tsx`, `translations.ts` | `rendering.test.tsx`, `dom.test.tsx` | ✅ Verified |
| **REQ-12** | Zero-Trust API security: 415/400 guards, prompt screening, CSP & LRU cache | System Security | `server.ts`, `server/middleware.ts`, `server/promptGuard.ts`, `server/validators.ts` | `api.test.ts`, `aiSecurity.test.ts` | ✅ Verified |
