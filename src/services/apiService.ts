// ============================================================
// src/services/apiService.ts
// Frontend API client communicating with backend Express routes
// Per ARCHITECTURE_PATTERNS.md §1 & SECURITY_STANDARDS.md §1
// ============================================================

import type {
  UrbanZone,
  PersonaProfile,
  DailyRoutinePlan,
  Language,
} from '@/types';

export interface RoutineRequestPayload {
  persona: PersonaProfile;
  zone: UrbanZone;
  language: Language;
}

export interface CommuteRequestPayload {
  originZone: string;
  destZone: string;
  distanceKm: number;
  currentAQI: number;
}

const API_BASE = typeof import.meta.env.VITE_API_BASE_URL === 'string'
  ? import.meta.env.VITE_API_BASE_URL
  : '';

async function readApiErrorMessage(res: Response, fallback: string): Promise<string> {
  const raw: unknown = await res.json().catch(() => null);
  if (typeof raw === 'object' && raw !== null && 'error' in raw && typeof raw.error === 'string') {
    return raw.error;
  }
  return fallback;
}

export const apiService = {
  async fetchHealth(): Promise<{ status: string; uptime: number }> {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) {
      throw new Error(`Health check failed with status ${res.status}`);
    }
    return (await res.json()) as { status: string; uptime: number };
  },

  async generateDailyRoutine(payload: RoutineRequestPayload): Promise<DailyRoutinePlan> {
    const res = await fetch(`${API_BASE}/api/routine-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const msg = await readApiErrorMessage(res, `HTTP ${res.status} failed to generate routine`);
      throw new Error(msg);
    }

    return (await res.json()) as DailyRoutinePlan;
  },

  async generateEmergencyAdvisory(zone: UrbanZone, language: Language): Promise<string> {
    const res = await fetch(`${API_BASE}/api/emergency-advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone, language }),
    });

    if (!res.ok) {
      const msg = await readApiErrorMessage(res, `HTTP ${res.status} failed to generate advisory`);
      throw new Error(msg);
    }

    const data = (await res.json()) as { advisory: string };
    return data.advisory;
  },
};
