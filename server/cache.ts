// ============================================================
// server/cache.ts
// In-Memory SHA-256 LRU Response Cache (100 Entries)
// ============================================================

import { createHash } from 'crypto';

export interface CacheEntry {
  data: unknown;
  cachedAt: number;
}

export const insightCache = new Map<string, CacheEntry>();
const MAX_CACHE_ENTRIES = 100;
export const CACHE_TTL_MS = 10 * 60 * 1000;

/**
 * Returns a non-expired cache entry, deleting it if its TTL has elapsed.
 */
export function getCachedEntry(key: string): CacheEntry | null {
  const entry = insightCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > CACHE_TTL_MS) {
    insightCache.delete(key);
    return null;
  }
  return entry;
}

/**
 * Creates a deterministic 16-character SHA-256 hex digest for an input payload.
 */
export function hashPayload(obj: unknown): string {
  return createHash('sha256').update(JSON.stringify(obj)).digest('hex').slice(0, 16);
}

/**
 * Evicts oldest entry when cache capacity exceeds maximum limit.
 */
export function pruneCache(): void {
  if (insightCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = insightCache.keys().next().value;
    if (firstKey !== undefined) insightCache.delete(firstKey);
  }
}
