// ============================================================
// src/components/Dashboard/AqiHeroCard.tsx
// Semicircular SVG AQI dial, boundary layer meteorology & simulation controls
// ============================================================

import { memo } from 'react';
import { getAQITextColor } from '@/lib/aqiCompute';
import type { InversionRiskResult } from '@/lib/aqiCompute';
import type { AQICategory, UrbanZone } from '@/types';

interface AqiHeroCardProps {
  zone: UrbanZone;
  aqiCategory: AQICategory;
  aqiColor: string;
  inversionStatus: InversionRiskResult;
  onSimulateSpike: () => void;
  onSimulateClean: () => void;
}

export const AqiHeroCard = memo(function AqiHeroCard({
  zone,
  aqiCategory,
  aqiColor,
  inversionStatus,
  onSimulateSpike,
  onSimulateClean,
}: AqiHeroCardProps) {
  const aqiInk = getAQITextColor(zone.aqi);
  const clampedRatio = Math.min(1, Math.max(0, zone.aqi / 500));
  const arcLength = Math.PI * 54;
  const dashOffset = arcLength * (1 - clampedRatio);

  return (
    <div className="sutra-card sutra-grid-bg rounded-3xl p-5 sm:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 flex flex-col sm:flex-row items-center sm:items-start gap-5 bg-white/90 rounded-2xl p-4 border border-[#E5E0D5]">
          <div className="relative shrink-0 w-36 h-24 flex flex-col items-center justify-end">
            <span className="sr-only">
              AQI gauge for {zone.zoneName}: {zone.aqi} out of 500 ({aqiCategory})
            </span>
            <svg viewBox="0 0 140 80" aria-hidden="true" className="w-36 h-22 overflow-visible">
              <path d="M 16 70 A 54 54 0 0 1 124 70" fill="none" stroke="#E5E0D5" strokeWidth="12" strokeLinecap="round" />
              <path
                d="M 16 70 A 54 54 0 0 1 124 70"
                fill="none"
                stroke={aqiColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute bottom-1 text-center">
              <h1 className="text-4xl font-black leading-none tracking-tight" style={{ color: aqiInk }}>
                {zone.aqi}
              </h1>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <span className="text-[11px] uppercase font-extrabold tracking-wider text-[#4B5B56]">
              Active Sector Telemetry
            </span>
            <div className="text-base font-black text-[#13201D] mt-0.5">{zone.zoneName}</div>
            <div className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white" style={{ backgroundColor: aqiColor }}>
              {aqiCategory}
            </div>
            <p className="text-xs text-[#4B5B56] mt-2">
              Dominant Pollutant: <strong className="text-[#13201D]">{zone.dominantPollutant}</strong>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-[#DCD6CA] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase font-extrabold tracking-wider text-[#4B5B56]">
                Boundary Layer Meteorology
              </span>
              <span className="text-base" aria-hidden="true">🌡️</span>
            </div>
            <div className="text-2xl font-black text-[#13201D] mt-2">
              {zone.temperatureC}°C{' '}
              <span className="text-xs font-semibold text-[#4B5B56]">/ {zone.humidityPercent}% RH</span>
            </div>
            <div className="text-xs text-[#4B5B56] mt-2 pt-2 border-t border-[#EFECE5] flex items-center justify-between">
              <span>Surface Wind</span>
              <strong className="text-[#13201D]">{zone.windSpeedKmh} km/h</strong>
            </div>
          </div>

          <div
            className={`rounded-2xl p-4 border border-l-4 flex flex-col justify-between ${
              inversionStatus.isInversion
                ? 'bg-amber-50 border-amber-200 border-l-amber-600'
                : 'bg-teal-50 border-teal-200 border-l-teal-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#13201D]">
                Inversion Risk
              </span>
              <span aria-hidden="true">{inversionStatus.isInversion ? '⚠️' : '✅'}</span>
            </div>
            <div className="text-lg font-black text-[#13201D] mt-1 capitalize">
              {inversionStatus.severity} Risk
            </div>
            <p className="text-xs text-[#394A45] mt-1 leading-relaxed">{inversionStatus.rationale}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[#DCD6CA] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#4B5B56] w-full sm:w-auto">Telemetry Simulation Engine:</span>
          <button
            type="button"
            onClick={onSimulateSpike}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-left bg-red-50 border border-red-300 text-red-900 hover:bg-red-100 transition-all focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            ⚡ Simulate Winter Smog Spike (+45 AQI)
          </button>
          <button
            type="button"
            onClick={onSimulateClean}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-left bg-teal-50 border border-teal-300 text-teal-900 hover:bg-teal-100 transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
          >
            🍃 Simulate Solar Wind Cleansing (-50 AQI)
          </button>
        </div>
        <span className="text-[11px] font-medium text-[#4B5B56]">
          Updated: {new Date(zone.lastUpdated).toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
});
