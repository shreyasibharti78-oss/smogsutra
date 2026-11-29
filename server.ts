// ============================================================
// server.ts
// Express 5 Backend Gateway for SmogSutra
// ============================================================

import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { insightCache, getCachedEntry, hashPayload, pruneCache } from './server/cache';
import { validateZone, validatePersona, sanitizeText, isPlainObject } from './server/validators';
import {
  helmetMiddleware,
  securityHeadersMiddleware,
  corsMiddleware,
  requireJsonContentType,
  requirePlainObjectBody,
  aiRateLimiter,
  safeErrorHandler,
} from './server/middleware';
import { getAiRoutineInsightsWithMeta, getEmergencyAdvisoryResult } from './server/aiService';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;

// 1. Defensive Middleware Chain
app.use(helmetMiddleware);
app.use(securityHeadersMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: '15kb' }));

// 2. Health Endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: Date.now(),
    cacheEntries: insightCache.size,
  });
});

// 3. Routine Insights Endpoint
app.post(
  '/api/routine-insights',
  requireJsonContentType,
  requirePlainObjectBody,
  aiRateLimiter,
  async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const { persona, zone, language = 'en' } = body;
    if (!validateZone(zone)) {
      return res.status(400).json({ error: 'Invalid zone telemetry payload or out-of-range values.' });
    }
    if (!validatePersona(persona)) {
      return res.status(400).json({ error: 'Invalid persona profile payload.' });
    }

    const cleanLang = sanitizeText(language, 10) || 'en';
    const cacheKey = hashPayload({ personaId: persona.id, zoneId: zone.zoneId, aqi: zone.aqi, cleanLang });

    const cachedEntry = getCachedEntry(cacheKey);
    if (cachedEntry && isPlainObject(cachedEntry.data)) {
      return res.status(200).json({ ...cachedEntry.data, cached: true });
    }

    const { plan, fallbackUsed } = await getAiRoutineInsightsWithMeta(persona, zone, cleanLang);
    if (!fallbackUsed) {
      pruneCache();
      insightCache.set(cacheKey, { data: plan, cachedAt: Date.now() });
    }
    return res.status(200).json(plan);
  }
);

// 4. Emergency Advisory Endpoint
app.post(
  '/api/emergency-advisory',
  requireJsonContentType,
  requirePlainObjectBody,
  aiRateLimiter,
  async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const { zone, language = 'en' } = body;
    if (!validateZone(zone)) {
      return res.status(400).json({ error: 'Invalid zone telemetry payload.' });
    }

    const cleanLang = sanitizeText(language, 10) || 'en';
    const cacheKey = hashPayload({ type: 'advisory', zoneId: zone.zoneId, aqi: zone.aqi, cleanLang });

    const cachedEntry = getCachedEntry(cacheKey);
    if (cachedEntry && isPlainObject(cachedEntry.data)) {
      return res.status(200).json({ ...cachedEntry.data, cached: true });
    }

    const result = await getEmergencyAdvisoryResult(zone, cleanLang);
    if (!result.fallbackUsed) {
      pruneCache();
      insightCache.set(cacheKey, {
        data: { advisory: result.advisory, source: result.source },
        cachedAt: Date.now(),
      });
    }
    return res.status(200).json({ advisory: result.advisory, source: result.source, cached: false });
  }
);

// 5. Static Assets & Express 5 Named Splat Fallback
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.get('*splat', (_req: Request, res: Response) => {
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('SmogSutra Backend Running. Build frontend with `npm run build` to serve SPA.');
    }
  });
});

// 6. Safe Error Handler
app.use(safeErrorHandler);

// 7. Server Listener
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[SmogSutra] Backend listening on port ${PORT}`);
  });
}

export { insightCache, hashPayload, aiRateLimiter };
