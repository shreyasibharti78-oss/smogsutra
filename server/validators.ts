// ============================================================
// server/validators.ts
// Strict boundary type guards, prototype-pollution checks & sanitization
// ============================================================

const ALLOWED_SENSITIVITY_LEVELS = new Set(['high', 'moderate', 'low']);
const ALLOWED_SUBCATEGORIES = new Set([
  'infant',
  'elderly',
  'asthmatic',
  'school-run',
  'cyclist',
  'transit-rider',
  'neighborhood-lead',
]);
const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  for (const key of Object.keys(v)) {
    if (FORBIDDEN_OBJECT_KEYS.has(key)) return false;
  }
  return true;
}

export function sanitizeText(text: unknown, maxLen = 2000): string {
  if (typeof text !== 'string') return '';
  const controlCharPattern = new RegExp('[' + String.fromCharCode(0) + '-' + String.fromCharCode(31) + ']', 'g');
  return text.replace(controlCharPattern, '').trim().slice(0, maxLen);
}

/**
 * Strips bounded HTML tags, markdown emphasis, and control chars in linear time.
 */
export function sanitizeProse(text: unknown, maxLen = 900): string {
  const cleaned = sanitizeText(text, maxLen * 2);
  if (!cleaned) return '';
  return cleaned
    .replace(/<[^>]{0,200}>/g, '')
    .replace(/[`*_#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export interface ValidatedZone {
  zoneId: string;
  zoneName: string;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  temperatureC: number;
  windSpeedKmh: number;
  inversionRisk: boolean;
}

export function validateZone(z: unknown): z is ValidatedZone {
  if (!isPlainObject(z)) return false;

  if (typeof z.zoneId !== 'string' || z.zoneId.length === 0 || z.zoneId.length > 50) return false;
  if (typeof z.zoneName !== 'string' || z.zoneName.length === 0 || z.zoneName.length > 100) return false;
  if (!isFiniteNumber(z.aqi) || z.aqi < 0 || z.aqi > 2000) return false;
  if (!isFiniteNumber(z.pm25) || z.pm25 < 0 || z.pm25 > 2000) return false;
  if (!isFiniteNumber(z.pm10) || z.pm10 < 0 || z.pm10 > 2000) return false;
  if (!isFiniteNumber(z.no2) || z.no2 < 0 || z.no2 > 1000) return false;
  if (!isFiniteNumber(z.temperatureC) || z.temperatureC < -50 || z.temperatureC > 60) return false;
  if (!isFiniteNumber(z.windSpeedKmh) || z.windSpeedKmh < 0 || z.windSpeedKmh > 250) return false;
  if (typeof z.inversionRisk !== 'boolean') return false;

  return true;
}

export interface ValidatedPersona {
  id: string;
  name: string;
  subCategory: string;
  sensitivityLevel: string;
  preferredStartHour: number;
  preferredEndHour: number;
}

export function validatePersona(p: unknown): p is ValidatedPersona {
  if (!isPlainObject(p)) return false;

  if (typeof p.id !== 'string' || p.id.length === 0 || p.id.length > 50) return false;
  if (typeof p.name !== 'string' || p.name.length === 0 || p.name.length > 100) return false;
  if (typeof p.subCategory !== 'string' || !ALLOWED_SUBCATEGORIES.has(p.subCategory)) return false;
  if (typeof p.sensitivityLevel !== 'string' || !ALLOWED_SENSITIVITY_LEVELS.has(p.sensitivityLevel)) return false;
  if (!isFiniteNumber(p.preferredStartHour) || p.preferredStartHour < 0 || p.preferredStartHour > 23) return false;
  if (!isFiniteNumber(p.preferredEndHour) || p.preferredEndHour < 0 || p.preferredEndHour > 23) return false;

  return true;
}
