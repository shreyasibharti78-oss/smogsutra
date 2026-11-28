// ============================================================
// server/aiService.ts
// Server-side Gemini 2.5 Flash gateway with deterministic heuristic fallback.
// Numbers are always computed deterministically; Gemini only formats prose.
// ============================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildDeterministicRoutine } from '../src/lib/compute/routine';
import type { DailyRoutinePlan } from '../src/types/routine';
import { sanitizeProse, type ValidatedPersona, type ValidatedZone } from './validators';

const GEMINI_TIMEOUT_MS = 8000;
const GEMINI_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'] as const;

function formatModelLabel(modelId: string): string {
  if (modelId === 'gemini-3.8-flash') return 'Gemini 3.8 Flash';
  if (modelId === 'gemini-3.7-flash') return 'Gemini 3.7 Flash';
  if (modelId === 'gemini-3.1-flash-lite') return 'Gemini 3.1 Flash Lite';
  return modelId;
}

function isAuthOrKeyError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status = (err as { status?: number }).status;
  return status === 400 || status === 401 || status === 403;
}

export function isConfiguredApiKey(key: string | undefined): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  if (trimmed.length < 10) return false;
  const lower = trimmed.toLowerCase();
  return !lower.startsWith('your_') && !lower.includes('placeholder') && !lower.includes('example');
}

function getAiClient(): GoogleGenerativeAI | null {
  if (process.env.NODE_ENV === 'test') return null;
  const key = process.env.GEMINI_API_KEY;
  return isConfiguredApiKey(key) ? new GoogleGenerativeAI(key.trim()) : null;
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Gemini request timed out')), ms);
        if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
          (timer as { unref: () => void }).unref();
        }
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export function generateHeuristicRoutine(
  persona: ValidatedPersona,
  zone: ValidatedZone,
  language: string
): DailyRoutinePlan {
  return buildDeterministicRoutine(persona, zone, language);
}

interface LlmRoutineProse {
  rationale?: unknown;
  hourlyNotes?: Array<{
    hour?: unknown;
    activity?: unknown;
    healthImpactNotes?: unknown;
    environmentalOffsetNotes?: unknown;
  }>;
  generalAdvice?: unknown[];
}

function mergeProseOntoPlan(basePlan: DailyRoutinePlan, parsed: LlmRoutineProse): DailyRoutinePlan {
  const safeRationale = sanitizeProse(parsed.rationale, 320);
  const notesByHour = new Map<number, { activity: string; healthImpactNotes: string; environmentalOffsetNotes: string }>();

  if (Array.isArray(parsed.hourlyNotes)) {
    for (const item of parsed.hourlyNotes) {
      if (item && typeof item.hour === 'number') {
        notesByHour.set(item.hour, {
          activity: sanitizeProse(item.activity, 140),
          healthImpactNotes: sanitizeProse(item.healthImpactNotes, 220),
          environmentalOffsetNotes: sanitizeProse(item.environmentalOffsetNotes, 220),
        });
      }
    }
  }

  const mergedSchedule = basePlan.hourlySchedule.map((slot) => {
    const override = notesByHour.get(slot.hour);
    if (!override) return slot;
    return {
      ...slot,
      activity: override.activity || slot.activity,
      healthImpactNotes: override.healthImpactNotes || slot.healthImpactNotes,
      environmentalOffsetNotes: override.environmentalOffsetNotes || slot.environmentalOffsetNotes,
    };
  });

  const mergedAdvice =
    Array.isArray(parsed.generalAdvice) && parsed.generalAdvice.length > 0
      ? parsed.generalAdvice
          .slice(0, 4)
          .map((item) => sanitizeProse(item, 220))
          .filter(Boolean)
      : basePlan.generalAdvice;

  return {
    ...basePlan,
    source: 'gemini',
    cached: false,
    optimalOutdoorWindow: {
      ...basePlan.optimalOutdoorWindow,
      rationale: safeRationale || basePlan.optimalOutdoorWindow.rationale,
    },
    hourlySchedule: mergedSchedule,
    generalAdvice: mergedAdvice.length > 0 ? mergedAdvice : basePlan.generalAdvice,
  };
}

export interface RoutineInsightResult {
  plan: DailyRoutinePlan;
  fallbackUsed: boolean;
}

export async function getAiRoutineInsightsWithMeta(
  persona: ValidatedPersona,
  zone: ValidatedZone,
  cleanLang: string
): Promise<RoutineInsightResult> {
  const basePlan = buildDeterministicRoutine(persona, zone, cleanLang);
  const aiClient = getAiClient();

  if (!aiClient) {
    return { plan: basePlan, fallbackUsed: false };
  }

  const prompt = `You are SmogSutra, a practical urban air quality assistant for families.
Rewrite ONLY the prose guidance in language "${cleanLang}" using the verified deterministic telemetry below. Do NOT invent or alter any numbers.
Persona: ${persona.name} (${persona.subCategory}, sensitivity: ${persona.sensitivityLevel})
Zone: ${zone.zoneName}, AQI: ${zone.aqi}, PM2.5: ${zone.pm25} ug/m3, Inversion: ${zone.inversionRisk}
Optimal Window: ${basePlan.optimalOutdoorWindow.startHour}:00-${basePlan.optimalOutdoorWindow.endHour}:00
Deterministic Exposure Score: ${basePlan.totalExposureScore} ug·h, Carbon Offset: ${basePlan.carbonOffsetKg} kg CO2
Hours: ${basePlan.hourlySchedule.map((h) => `${h.hour}:00 (${h.recommendation}, AQI ${h.predictedAQI})`).join(', ')}

Return ONLY valid JSON:
{"rationale":"1 concise sentence","hourlyNotes":[{"hour":7,"activity":"short title","healthImpactNotes":"1 sentence","environmentalOffsetNotes":"1 sentence"}],"generalAdvice":["4 short practical free/low-cost tips"]}`;

  for (const modelId of GEMINI_MODELS) {
    try {
      const model = aiClient.getGenerativeModel({
        model: modelId,
        generationConfig: { maxOutputTokens: 1400, responseMimeType: 'application/json' },
      });

      const aiResponse = await withTimeout(model.generateContent(prompt), GEMINI_TIMEOUT_MS);
      const jsonMatch = aiResponse.response.text().match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as LlmRoutineProse;
        return {
          plan: { ...mergeProseOntoPlan(basePlan, parsed), model: formatModelLabel(modelId) },
          fallbackUsed: false,
        };
      }
    } catch (err) {
      console.error(`[AI GATEWAY LOG] ${modelId} fallback triggered:`, err);
      if (isAuthOrKeyError(err)) break;
    }
  }

  return { plan: basePlan, fallbackUsed: true };
}

export async function getAiRoutineInsights(
  persona: ValidatedPersona,
  zone: ValidatedZone,
  cleanLang: string
): Promise<DailyRoutinePlan> {
  const { plan } = await getAiRoutineInsightsWithMeta(persona, zone, cleanLang);
  return plan;
}

export interface AdvisoryResult {
  advisory: string;
  source: 'gemini' | 'heuristic';
  fallbackUsed: boolean;
}

export async function getEmergencyAdvisoryResult(
  zone: ValidatedZone,
  cleanLang: string
): Promise<AdvisoryResult> {
  const fallbackText = `EMERGENCY SMOG ADVISORY: ${zone.zoneName} is reporting AQI ${zone.aqi} (PM2.5: ${zone.pm25} µg/m³). ${
    zone.inversionRisk ? 'Severe boundary layer inversion detected.' : 'Elevated particulate concentrations active.'
  } All schools should suspend outdoor recreation. High-risk residents must seal room perimeters and run HEPA or DIY box-fan air filtration. Commuters should avoid open-air cycling and switch to underground metro lines.`;

  const aiClient = getAiClient();
  if (!aiClient) {
    return { advisory: fallbackText, source: 'heuristic', fallbackUsed: false };
  }

  const prompt = `You are SmogSutra public safety broadcaster. Generate an urgent 2-sentence public safety smog advisory in language "${cleanLang}" for ${zone.zoneName} reporting AQI ${zone.aqi} (PM2.5: ${zone.pm25} ug/m3, boundary inversion: ${zone.inversionRisk}). Focus on masks, indoor sealing, and vulnerable resident welfare. Return ONLY plain text without markdown.`;

  for (const modelId of GEMINI_MODELS) {
    try {
      const model = aiClient.getGenerativeModel({
        model: modelId,
        generationConfig: { maxOutputTokens: 250 },
      });
      const aiResponse = await withTimeout(model.generateContent(prompt), GEMINI_TIMEOUT_MS);
      const text = sanitizeProse(aiResponse.response.text(), 900);
      if (text) {
        return { advisory: text, source: 'gemini', fallbackUsed: false };
      }
    } catch (err) {
      console.error(`[AI ADVISORY LOG] ${modelId} falling back:`, err);
      if (isAuthOrKeyError(err)) break;
    }
  }

  return { advisory: fallbackText, source: 'heuristic', fallbackUsed: true };
}

export async function getEmergencyAdvisoryText(zone: ValidatedZone, cleanLang: string): Promise<string> {
  const { advisory } = await getEmergencyAdvisoryResult(zone, cleanLang);
  return advisory;
}
