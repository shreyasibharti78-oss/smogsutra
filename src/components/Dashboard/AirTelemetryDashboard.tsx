// ============================================================
// src/components/Dashboard/AirTelemetryDashboard.tsx
// Hyperlocal AQI telemetry cockpit with semicircular AQI gauge & sparklines
// ============================================================

import { memo } from 'react';
import { useAirAnalytics } from '@/hooks/useAirAnalytics';
import { Sparkline } from '@/components/shared/Sparkline';
import { ZoneCard } from '@/components/shared/ZoneCard';
import { SmogHeatmap } from './SmogHeatmap';

function getAqiInk(aqi: number): string {
  if (aqi <= 50) return '#047857';
  if (aqi <= 100) return '#B45309';
  if (aqi <= 150) return '#C2410C';
  if (aqi <= 200) return '#B91C1C';
  if (aqi <= 300) return '#7E22CE';
  return '#881337';
}

export const AirTelemetryDashboard = memo(function AirTelemetryDashboard() {
  const {
    zones,
    currentZone,
    selectedZoneId,
    setSelectedZoneId,
    aqiCategory,
    aqiColor,
    inversionStatus,
    pollutantBreakdown,
    simulateSmogSpike,
    simulateCleanDispersion,
  } = useAirAnalytics();

  const aqiInk = getAqiInk(currentZone.aqi);
  const clampedRatio = Math.min(1, Math.max(0, currentZone.aqi / 500));
  const arcLength = Math.PI * 54;
  const dashOffset = arcLength * (1 - clampedRatio);

  return (
    <section aria-label="Hyperlocal AQI Telemetry Dashboard" className="flex flex-col gap-6 fade-in">
      {/* Top Hero Cockpit */}
      <div className="sutra-card sutra-grid-bg rounded-3xl p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Semicircular AQI Dial + Sector Headline */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row items-center sm:items-start gap-5 bg-white/90 rounded-2xl p-4 border border-[#E5E0D5]">
            <div className="relative shrink-0 w-36 h-24 flex flex-col items-center justify-end">
              <span className="sr-only">
                AQI gauge for {currentZone.zoneName}: {currentZone.aqi} out of 500 ({aqiCategory})
              </span>
              <svg viewBox="0 0 140 80" aria-hidden="true" className="w-36 h-22 overflow-visible">
                <path
                  d="M 16 70 A 54 54 0 0 1 124 70"
                  fill="none"
                  stroke="#E5E0D5"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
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
                  {currentZone.aqi}
                </h1>
              </div>
            </div>

            <div className="text-center sm:text-left">
              <span className="text-[11px] uppercase font-extrabold tracking-wider text-[#4B5B56]">
                Active Sector Telemetry
              </span>
              <div className="text-base font-black text-[#13201D] mt-0.5">{currentZone.zoneName}</div>
              <div
                className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white"
                style={{ backgroundColor: aqiColor }}
              >
                {aqiCategory}
              </div>
              <p className="text-xs text-[#4B5B56] mt-2">
                Dominant Pollutant: <strong className="text-[#13201D]">{currentZone.dominantPollutant}</strong>
              </p>
            </div>
          </div>

          {/* Right: Boundary Layer + Inversion Risk Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-[#DCD6CA] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase font-extrabold tracking-wider text-[#4B5B56]">
                  Boundary Layer Meteorology
                </span>
                <span className="text-base" aria-hidden="true">🌡️</span>
              </div>
              <div className="text-2xl font-black text-[#13201D] mt-2">
                {currentZone.temperatureC}°C{' '}
                <span className="text-xs font-semibold text-[#4B5B56]">/ {currentZone.humidityPercent}% RH</span>
              </div>
              <div className="text-xs text-[#4B5B56] mt-2 pt-2 border-t border-[#EFECE5] flex items-center justify-between">
                <span>Surface Wind</span>
                <strong className="text-[#13201D]">{currentZone.windSpeedKmh} km/h</strong>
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
              <p className="text-xs text-[#394A45] mt-1 leading-relaxed">
                {inversionStatus.rationale}
              </p>
            </div>
          </div>
        </div>

        {/* Simulation Control Bar */}
        <div className="mt-5 pt-4 border-t border-[#DCD6CA] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#4B5B56] w-full sm:w-auto">
              Telemetry Simulation Engine:
            </span>
            <button
              type="button"
              onClick={simulateSmogSpike}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-left bg-red-50 border border-red-300 text-red-900 hover:bg-red-100 transition-all focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              ⚡ Simulate Winter Smog Spike (+45 AQI)
            </button>
            <button
              type="button"
              onClick={simulateCleanDispersion}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-left bg-teal-50 border border-teal-300 text-teal-900 hover:bg-teal-100 transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            >
              🍃 Simulate Solar Wind Cleansing (-50 AQI)
            </button>
          </div>
          <span className="text-[11px] font-medium text-[#4B5B56]">
            Updated: {new Date(currentZone.lastUpdated).toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Main Split: Spatial Smog Heatmap & Pollutant Trend Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SmogHeatmap
          zones={zones}
          selectedZoneId={selectedZoneId}
          onSelectZone={setSelectedZoneId}
        />

        <div className="lg:col-span-5 sutra-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-[#13201D] flex items-center gap-2">
              <span aria-hidden="true">📈</span> Pollutant Trend Sparklines
            </h2>
            <p className="text-xs text-[#4B5B56] mt-0.5">
              Multi-parameter gas &amp; particulate telemetry ({currentZone.zoneName})
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {pollutantBreakdown.map((pollutant) => {
              const isHigh = pollutant.current > pollutant.threshold;
              return (
                <div
                  key={pollutant.type}
                  className="bg-[#F6F4EF] border border-[#E2DDD3] rounded-2xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-[92px]">
                    <div className="flex items-center gap-1">
                      <span className="font-black text-sm text-[#13201D]">{pollutant.type}</span>
                      <span className="text-[10px] text-[#4B5B56]">({pollutant.unit})</span>
                    </div>
                    <div className="text-xs font-bold text-[#13201D] mt-0.5">
                      {pollutant.current}{' '}
                      <span className="text-[10px] font-medium text-[#4B5B56]">/ {pollutant.threshold}</span>
                    </div>
                  </div>

                  <div className="flex-1 flex justify-center">
                    <Sparkline
                      values={pollutant.history}
                      color={isHigh ? '#B91C1C' : '#0F766E'}
                      width={120}
                      height={30}
                      label={`${pollutant.type} 7-hour trend`}
                    />
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        pollutant.status === 'Hazardous' || pollutant.status === 'Critical'
                          ? 'bg-red-100 text-red-900 border-red-300'
                          : pollutant.status === 'Unhealthy' || pollutant.status === 'Moderate'
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-teal-100 text-teal-900 border-teal-300'
                      }`}
                    >
                      {pollutant.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-xs text-[#394A45] bg-[#EFECE5] rounded-xl p-3 border border-[#DCD6CA]">
            💡 <strong>Winter Smog Note:</strong> Secondary PM2.5 surges when humidity exceeds 75% alongside trapped vehicle NO2.
          </div>
        </div>
      </div>

      {/* Bottom Sector Grid */}
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-black text-[#13201D] flex items-center gap-2">
          <span aria-hidden="true">🏙️</span> Monitored Urban Sectors ({zones.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {zones.map((zone) => (
            <ZoneCard
              key={zone.zoneId}
              zone={zone}
              isSelected={zone.zoneId === selectedZoneId}
              onSelect={setSelectedZoneId}
            />
          ))}
        </div>
      </div>
    </section>
  );
});
