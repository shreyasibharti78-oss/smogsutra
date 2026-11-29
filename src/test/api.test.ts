// ============================================================
// src/test/api.test.ts
// Tier 5: Live HTTP Backend API & Request Gate Tests
// ============================================================

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { Server } from 'http';
import { app, insightCache } from '../../server';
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

  it('Verifies Helmet, frameguard, CORP, and Permissions-Policy headers', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('content-security-policy')).not.toBeNull();
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('cross-origin-resource-policy')).toBe('same-origin');
    expect(res.headers.get('permissions-policy')).toContain('camera=()');
    expect(res.headers.get('x-powered-by')).toBeNull();
  });

  it('POST /api/routine-insights returns 200 with valid payload', async () => {
    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ persona: DEFAULT_PERSONAS[0], zone: DEFAULT_ZONES[0], language: 'en' }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.persona).toBe(DEFAULT_PERSONAS[0].name);
    expect(data.optimalOutdoorWindow).toBeDefined();
    expect(data.hourlySchedule.length).toBeGreaterThan(0);
    expect(typeof data.totalExposureScore).toBe('number');
  });

  it('Verifies in-memory SHA-256 LRU cache hit and cached flag', async () => {
    const payload = { persona: DEFAULT_PERSONAS[3], zone: DEFAULT_ZONES[3], language: 'en' };
    const initialCacheSize = insightCache.size;

    const res1 = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const d1 = await res1.json();
    expect(res1.status).toBe(200);
    expect(d1.source).toBe('heuristic');
    expect(d1.cached).toBe(false);

    const tStart = performance.now();
    const res2 = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const tElapsed = performance.now() - tStart;
    const d2 = await res2.json();

    expect(res2.status).toBe(200);
    expect(d2.cached).toBe(true);
    expect(tElapsed).toBeLessThan(50);
    expect(insightCache.size).toBeGreaterThanOrEqual(initialCacheSize);
  });

  it('POST /api/routine-insights rejects non-JSON Content-Type with 415', async () => {
    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: 'raw text',
    });
    expect(res.status).toBe(415);
  });

  it('POST /api/routine-insights returns 400 on out-of-range zone or prototype keys', async () => {
    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        persona: DEFAULT_PERSONAS[0],
        zone: { ...DEFAULT_ZONES[0], aqi: -99 },
        language: 'en',
      }),
    });
    expect(res.status).toBe(400);

    const protoRes = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"constructor":{"prototype":{"polluted":true}}}',
    });
    expect(protoRes.status).toBe(400);
  });

  it('POST /api/routine-insights returns 400 on invalid persona profile', async () => {
    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        persona: { ...DEFAULT_PERSONAS[0], sensitivityLevel: 'extreme' },
        zone: DEFAULT_ZONES[0],
      }),
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/routine-insights returns rate limit headers on response', async () => {
    const res = await fetch(`${baseUrl}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ persona: DEFAULT_PERSONAS[2], zone: DEFAULT_ZONES[2], language: 'en' }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('ratelimit-limit')).not.toBeNull();
    expect(res.headers.get('ratelimit-remaining')).not.toBeNull();
  });

  it('POST /api/emergency-advisory returns 200 with advisory and 400 on null zone', async () => {
    const okRes = await fetch(`${baseUrl}/api/emergency-advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone: DEFAULT_ZONES[0], language: 'en' }),
    });
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.advisory).toContain('EMERGENCY SMOG ADVISORY');

    const badRes = await fetch(`${baseUrl}/api/emergency-advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone: null, language: 'en' }),
    });
    expect(badRes.status).toBe(400);
  });

  it('Express 5 *splat fallback handles client routing without crashing', async () => {
    const res = await fetch(`${baseUrl}/some-spa-deep-route`);
    expect(res.status).toBe(200);
  });
});
