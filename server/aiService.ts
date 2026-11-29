// ============================================================
// server/aiService.ts
// Server-side Gemini Flash gateway with deterministic heuristic fallback.
// Numbers are always computed deterministically; Gemini only formats prose.
// ============================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildDeterministicRoutine } from '../src/lib/compute/routine';
import type { DailyRoutinePlan } from '../src/types/routine';
import {
  buildAdvisoryPrompt,
  buildRoutinePrompt,
  mergeProseOntoPlan,
  type LlmRoutineProse,
} from './promptGuard';
import { sanitizeProse, type ValidatedPersona, type ValidatedZone } from './validators';

const GEMINI_TIMEOUT_MS = 8000;
const GEMINI_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'] as const;

const MODEL_LABELS: Record<string, string> = {
  'gemini-3.1-flash-lite': 'Gemini 3.1 Flash Lite',
  'gemini-3.8-flash': 'Gemini 3.8 Flash',
  'gemini-3.7-flash': 'Gemini 3.7 Flash',
};

function isAuthOrKeyError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null || !('status' in err)) return false;
  return err.status === 400 || err.status === 401 || err.status === 403;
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
          timer.unref();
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
  if (!aiClient) return { plan: basePlan, fallbackUsed: false };

  const prompt = buildRoutinePrompt(persona, zone, basePlan, cleanLang);

  for (const modelId of GEMINI_MODELS) {
    try {
      const model = aiClient.getGenerativeModel({
        model: modelId,
        generationConfig: { maxOutputTokens: 1400, responseMimeType: 'application/json' },
      });
      const aiResponse = await withTimeout(model.generateContent(prompt), GEMINI_TIMEOUT_MS);
      const rawText = aiResponse.response.text();
      const firstBrace = rawText.indexOf('{');
      const lastBrace = rawText.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        const parsed = JSON.parse(rawText.slice(firstBrace, lastBrace + 1)) as LlmRoutineProse;
        return {
          plan: { ...mergeProseOntoPlan(basePlan, parsed), model: MODEL_LABELS[modelId] || modelId },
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
  if (!aiClient) return { advisory: fallbackText, source: 'heuristic', fallbackUsed: false };

  const prompt = buildAdvisoryPrompt(zone, cleanLang);

  for (const modelId of GEMINI_MODELS) {
    try {
      const model = aiClient.getGenerativeModel({ model: modelId, generationConfig: { maxOutputTokens: 250 } });
      const aiResponse = await withTimeout(model.generateContent(prompt), GEMINI_TIMEOUT_MS);
      const text = sanitizeProse(aiResponse.response.text(), 900);
      if (text) return { advisory: text, source: 'gemini', fallbackUsed: false };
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
