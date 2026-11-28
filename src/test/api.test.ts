// ============================================================
// src/test/api.test.ts
// Tier 5: Server HTTP API & Security Validation Tests
// Tests live HTTP backend routes, type guards, caching, and Helmet security
// Per TESTING_STANDARDS.md §3 (Tier 5)
// ============================================================

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { Server } from 'http';
import { app, insightCache } from '../../server';
import { getCachedEntry, CACHE_TTL_MS } from '../../server/cache';
import { sanitizeProse } from '../../server/validators';
import { isConfiguredApiKey } from '../../server/aiService';
import { buildDeterministicRoutine } from '@/lib/aqiCompute';
import { DEFAULT_ZONES, DEFAULT_PERSONAS } from '@/lib/constants';

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const address = server.address();
      if (address && typeof address === 'object') {
        baseUrl = `http://localhost:${address.port}`;
      }
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => {
    server.close(() => resolve());
  });
});

describe('Live HTTP Backend API Endpoints', () => {
  it('GET /api/health returns status 200 and health telemetry', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);

    const json = (await res.json()) as { status: string; uptime: number; cacheEntries: number };
    expect(json.status).toBe('ok');
    expect(typeof json.uptime).toBe('number');
    expect(typeof json.cacheEntries).toBe('number');
  });

  it('Verifies Helmet security headers on HTTP responses', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('content-security-policy')).not.toBeNull();
  });

  it('POST /api/routine-insights returns 200 with valid payload', async () => {
    const payload = {
      persona: DEFAULT_PERSONAS[0],
      zone: DEFAULT_ZONES[0],
      language: 'en',
    };

    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.persona).toBe(DEFAULT_PERSONAS[0].name);
    expect(data.optimalOutdoorWindow).toBeDefined();
    expect(data.hourlySchedule.length).toBeGreaterThan(0);
    expect(typeof data.totalExposureScore).toBe('number');
  });

  it('Verifies in-memory SHA-256 LRU cache hit on repeated payload', async () => {
    const payload = {
      persona: DEFAULT_PERSONAS[1],
      zone: DEFAULT_ZONES[1],
      language: 'en',
    };

    const initialCacheSize = insightCache.size;

    // First request (populates cache)
    const res1 = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(res1.status).toBe(200);

    // Second request (sub-10ms from cache)
    const tStart = performance.now();
    const res2 = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const tElapsed = performance.now() - tStart;

    expect(res2.status).toBe(200);
    expect(tElapsed).toBeLessThan(50); // fast local retrieval
    expect(insightCache.size).toBeGreaterThanOrEqual(initialCacheSize);
  });

  it('POST /api/routine-insights returns 400 on malformed or out-of-range zone', async () => {
    const invalidPayload = {
      persona: DEFAULT_PERSONAS[0],
      zone: {
        zoneId: 'BAD_ZONE',
        zoneName: 'Bad Zone',
        aqi: -99, // Out of range (< 0)
        pm25: 100,
        pm10: 100,
        no2: 50,
        temperatureC: 15,
        windSpeedKmh: 5,
        inversionRisk: false,
      },
      language: 'en',
    };

    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidPayload),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain('Invalid zone telemetry payload');
  });

  it('POST /api/routine-insights returns 400 on invalid persona profile', async () => {
    const invalidPayload = {
      persona: {
        id: '', // Empty ID
        name: '',
      },
      zone: DEFAULT_ZONES[0],
      language: 'en',
    };

    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidPayload),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain('Invalid persona profile payload');
  });

  it('POST /api/routine-insights returns rate limit headers on response', async () => {
    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        persona: DEFAULT_PERSONAS[2],
        zone: DEFAULT_ZONES[2],
        language: 'en',
      }),
    });

    expect(res.status).toBe(200);
    // Express rate limit standard headers
    expect(res.headers.get('ratelimit-limit')).not.toBeNull();
    expect(res.headers.get('ratelimit-remaining')).not.toBeNull();
  });

  it('POST /api/emergency-advisory returns 200 with localized advisory text', async () => {
    const res = await fetch(`${baseUrl}/api/emergency-advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone: DEFAULT_ZONES[0], language: 'en' }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.advisory).toContain('EMERGENCY SMOG ADVISORY');
  });

  it('POST /api/emergency-advisory returns 400 when zone is omitted', async () => {
    const res = await fetch(`${baseUrl}/api/emergency-advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone: null, language: 'en' }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain('Invalid zone telemetry');
  });

  it('Express 5 *splat fallback handles client routing without crashing', async () => {
    const res = await fetch(`${baseUrl}/some-spa-deep-route`);
    // Status 200 (serves SPA index.html or fallback text)
    expect(res.status).toBe(200);
  });

  it('Returns source and cached flags on repeated routine-insights calls', async () => {
    const payload = {
      persona: DEFAULT_PERSONAS[3],
      zone: DEFAULT_ZONES[3],
      language: 'en',
    };

    const res1 = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const d1 = await res1.json();
    expect(d1.source).toBe('heuristic');
    expect(d1.cached).toBe(false);

    const res2 = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const d2 = await res2.json();
    expect(d2.source).toBe('heuristic');
    expect(d2.cached).toBe(true);
  });
});

describe('AI Sanitization, Key Guard & Cache TTL Regressions', () => {
  it('sanitizeProse strips HTML tags and markdown and caps length', () => {
    const dirty = '<script>alert(1)</script>**Stay indoors** `now`';
    expect(sanitizeProse(dirty, 100)).toBe('alert(1)Stay indoors now');
    expect(sanitizeProse('a'.repeat(50), 10)).toHaveLength(10);
  });

  it('isConfiguredApiKey rejects empty and placeholder keys', () => {
    expect(isConfiguredApiKey(undefined)).toBe(false);
    expect(isConfiguredApiKey('')).toBe(false);
    expect(isConfiguredApiKey('your_gemini_api_key_here')).toBe(false);
    expect(isConfiguredApiKey('placeholder_key_12345')).toBe(false);
    expect(isConfiguredApiKey('real_looking_secret_token_12345')).toBe(true);
  });

  it('getCachedEntry expires stale cache entries after CACHE_TTL_MS', () => {
    const key = 'ttl-test-key';
    insightCache.set(key, {
      data: { ok: true },
      cachedAt: Date.now() - CACHE_TTL_MS - 1000,
    });
    expect(getCachedEntry(key)).toBeNull();
    expect(insightCache.has(key)).toBe(false);
  });

  it('buildDeterministicRoutine varies metrics by persona and zone without NaN', () => {
    const highRiskPlan = buildDeterministicRoutine(DEFAULT_PERSONAS[0], DEFAULT_ZONES[1], 'en');
    const commuterPlan = buildDeterministicRoutine(DEFAULT_PERSONAS[3], DEFAULT_ZONES[3], 'en');
    expect(Number.isFinite(highRiskPlan.totalExposureScore)).toBe(true);
    expect(highRiskPlan.totalExposureScore).toBeGreaterThan(commuterPlan.totalExposureScore);
    expect(highRiskPlan.carbonOffsetKg).not.toBe(commuterPlan.carbonOffsetKg);
    expect(highRiskPlan.source).toBe('heuristic');
  });
});
