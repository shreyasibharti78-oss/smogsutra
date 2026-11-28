// ============================================================
// src/lib/compute/routine.ts
// Deterministic daily routine & exposure optimizer engine
// All numeric metrics are computed deterministically here, never by an LLM.
// ============================================================

import type { DailyRoutinePlan, RoutineHour } from '../../types/routine';

export interface RoutineZoneInput {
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

export interface RoutinePersonaInput {
  id: string;
  name: string;
  subCategory: string;
  sensitivityLevel: string;
  preferredStartHour: number;
  preferredEndHour: number;
}

const CARBON_OFFSET_BY_SUBCATEGORY: Record<string, number> = {
  'transit-rider': 3.8,
  'school-run': 3.4,
  cyclist: 4.2,
  'neighborhood-lead': 3.1,
  asthmatic: 2.6,
  infant: 2.4,
  elderly: 2.2,
};

function buildHourlySlots(
  persona: RoutinePersonaInput,
  zone: RoutineZoneInput,
  safeStart: number,
  safeEnd: number
): RoutineHour[] {
  const isHighRisk = persona.sensitivityLevel === 'high' || zone.aqi > 150;
  const hours = [7, 8, 9, 12, 14, 17, 19, 21];

  return hours.map((h) => {
    const isMorningInversion = h >= 7 && h <= 10 && (zone.inversionRisk || zone.aqi > 150);
    const isMiddaySafe = h >= safeStart && h <= safeEnd;

    let recommendation: RoutineHour['recommendation'] = 'moderate-caution';
    let activity = 'Indoor productive work / rest';
    let healthNote = 'Keep windows latched and maintain indoor filtration.';
    let offsetNote = 'Consolidated household errands to cut cold-start vehicle trips (~0.8 kg CO2 saved).';

    if (isMorningInversion) {
      recommendation = 'indoor-only';
      activity = 'High-efficiency indoor routine (HEPA / DIY box active)';
      healthNote = `Morning inversion trap in ${zone.zoneName} (AQI ${zone.aqi}). Avoid outdoor exertion and seal drafts.`;
      offsetNote = 'Shifted morning commute off peak surface roads, avoiding ~1.4 kg CO2.';
    } else if (isMiddaySafe && zone.aqi < 200) {
      recommendation = isHighRisk ? 'moderate-caution' : 'safe-outdoor';
      activity = isHighRisk ? 'Brief outdoor errand or walk with fitted N95' : 'Optimal outdoor errands & ventilation window';
      healthNote = 'Midday solar convection improves boundary-layer mixing and lowers surface PM2.5.';
      offsetNote = 'Combined walking/metro errands during lower-pollution midday hours (~1.1 kg CO2 saved).';
    } else if (h >= 17) {
      recommendation = isHighRisk ? 'indoor-only' : 'mask-required';
      activity = 'Evening indoor meals & low-emission transit return';
      healthNote = 'Evening traffic peak and cooling air elevate surface PM2.5 and NO2.';
      offsetNote = 'Used underground metro or electric transit instead of private car (~1.8 kg CO2 saved).';
    }

    const factor = isMorningInversion ? 1.15 : isMiddaySafe ? 0.7 : 1.0;

    return {
      hour: h,
      timeLabel: `${h.toString().padStart(2, '0')}:00`,
      activity,
      recommendation,
      predictedAQI: Math.max(20, Math.round(zone.aqi * factor)),
      smogDispersionFactor: isMiddaySafe ? 0.85 : isMorningInversion ? 0.25 : 0.4,
      inversionLikelihood: isMorningInversion ? 'high' : isMiddaySafe ? 'low' : 'moderate',
      healthImpactNotes: healthNote,
      environmentalOffsetNotes: offsetNote,
    };
  });
}

/**
 * Generates a fully deterministic daily routine plan from zone telemetry and persona sensitivity.
 */
export function buildDeterministicRoutine(
  persona: RoutinePersonaInput,
  zone: RoutineZoneInput,
  language = 'en'
): DailyRoutinePlan {
  const isHighRisk = persona.sensitivityLevel === 'high' || zone.aqi > 150;
  const safeStart = zone.inversionRisk ? 13 : 11;
  const safeEnd = zone.inversionRisk ? 16 : 17;
  const sensitivityMultiplier = persona.sensitivityLevel === 'high' ? 2.1 : persona.sensitivityLevel === 'moderate' ? 3.4 : 4.5;
  const inversionPenalty = zone.inversionRisk ? 1.15 : 1.0;

  return {
    generatedAt: Date.now(),
    persona: persona.name,
    language,
    source: 'heuristic',
    cached: false,
    optimalOutdoorWindow: {
      startHour: safeStart,
      endHour: safeEnd,
      rationale: `Thermal solar convection breaks the smog blanket between ${safeStart}:00 and ${safeEnd}:00 in ${zone.zoneName}, improving dispersion.`,
    },
    hourlySchedule: buildHourlySlots(persona, zone, safeStart, safeEnd),
    totalExposureScore: Math.max(1, Math.round(zone.pm25 * sensitivityMultiplier * inversionPenalty)),
    carbonOffsetKg: CARBON_OFFSET_BY_SUBCATEGORY[persona.subCategory] ?? 3.0,
    generalAdvice: [
      isHighRisk
        ? 'Keep bedrooms sealed during morning inversion (6:00 AM - 10:00 AM) and run HEPA or a DIY Corsi-Rosenthal box at 4 ACH.'
        : 'Prioritize midday ventilation only when outdoor AQI drops below indoor levels; otherwise keep windows latched.',
      'Use a well-fitted N95 / FFP2 respirator outdoors; cloth and surgical masks do not block PM2.5.',
      'Prefer underground metro or electric transit over open walking/cycling near busy roads when AQI exceeds 150.',
      'Check on elderly relatives and children with asthma during severe smog spikes and avoid indoor incense or biomass smoke.',
    ],
  };
}
