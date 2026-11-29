// ============================================================
// src/components/Routine/RoutineMetricsSummary.tsx
// Source badge, deterministic formula disclosure & KPI highlight cards
// ============================================================

import { memo } from 'react';
import type { DailyRoutinePlan } from '@/types';

interface RoutineMetricsSummaryProps {
  routinePlan: DailyRoutinePlan;
}

export const RoutineMetricsSummary = memo(function RoutineMetricsSummary({
  routinePlan,
}: RoutineMetricsSummaryProps) {
  const isGemini = routinePlan.source === 'gemini';
  const sourceLabel = isGemini
    ? routinePlan.model || 'Gemini 3.1 Flash Lite'
    : 'Offline rule engine';

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
            isGemini
              ? 'bg-sky-50 text-sky-900 border-sky-300'
              : 'bg-white text-[#13201D] border-[#DCD6CA]'
          }`}
        >
          <span aria-hidden="true">{isGemini ? '✨' : '⚙️'}</span>
          <span>
            {sourceLabel}
            {routinePlan.cached ? ' (cached)' : ''}
          </span>
        </span>

        <details className="text-xs text-[#4B5B56]">
          <summary className="cursor-pointer font-semibold hover:text-[#13201D] focus:outline-none focus:ring-2 focus:ring-[#0F766E] rounded px-1">
            How the numbers work
          </summary>
          <p className="mt-1 max-w-xl text-[11px] text-[#13201D] bg-white border border-[#DCD6CA] rounded-xl p-2.5 shadow-xs">
            All doses, AQI dispersion factors, CADR targets (4 ACH), and carbon offsets are computed deterministically using US-EPA breakpoints and mass-balance equations (see <code>README.md</code> §2 &amp; §4); Gemini only formats prose guidance.
          </p>
        </details>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#0F766E]">
              Optimal Outdoor Activity Window
            </span>
            <div className="text-2xl font-black text-[#13201D] mt-1">
              {routinePlan.optimalOutdoorWindow.startHour}:00 – {routinePlan.optimalOutdoorWindow.endHour}:00
            </div>
          </div>
          <p className="text-xs text-[#394A45] mt-2 leading-relaxed">
            {routinePlan.optimalOutdoorWindow.rationale}
          </p>
        </div>

        <div className="sutra-card rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#4B5B56]">
              Predicted PM2.5 Dose
            </span>
            <div className="text-2xl font-black text-sky-800 mt-1">
              {routinePlan.totalExposureScore} µg·h
            </div>
          </div>
          <p className="text-xs text-[#4B5B56] mt-2 leading-relaxed">
            Avoiding morning inversion peaks cuts pulmonary particulate intake.
          </p>
        </div>

        <div className="sutra-card rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#4B5B56]">
              Carbon Abatement
            </span>
            <div className="text-2xl font-black text-[#0F766E] mt-1">
              {routinePlan.carbonOffsetKg} kg CO₂
            </div>
          </div>
          <p className="text-xs text-[#4B5B56] mt-2 leading-relaxed">
            Achieved by consolidating errands and shifting motorized trips.
          </p>
        </div>
      </div>
    </>
  );
});
