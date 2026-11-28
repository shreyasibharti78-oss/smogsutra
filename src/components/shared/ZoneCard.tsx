// ============================================================
// src/components/shared/ZoneCard.tsx
// Editorial urban zone status card with high-contrast AQI badge
// ============================================================

import { memo } from 'react';
import type { UrbanZone } from '@/types';
import { getAQIColor } from '@/lib/aqiCompute';

interface ZoneCardProps {
  zone: UrbanZone;
  isSelected: boolean;
  onSelect: (zoneId: string) => void;
}

export const ZoneCard = memo(function ZoneCard({
  zone,
  isSelected,
  onSelect,
}: ZoneCardProps) {
  const aqiColor = getAQIColor(zone.aqi);

  return (
    <div
      role="article"
      aria-label={`${zone.zoneName} air quality status`}
      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
        isSelected
          ? 'bg-white border-[#0F766E] ring-2 ring-[#0F766E]/25 shadow-md'
          : 'bg-white border-[#DCD6CA] hover:border-[#0F766E]/50 shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-[#13201D] text-sm leading-snug">{zone.zoneName}</h3>
          <p className="text-xs text-[#4B5B56] mt-0.5">
            Primary: <span className="text-[#13201D] font-semibold">{zone.dominantPollutant}</span>
          </p>
        </div>
        <div
          className="shrink-0 px-2.5 py-1 rounded-xl text-xs font-black text-white flex items-center gap-1.5 shadow-xs"
          style={{ backgroundColor: aqiColor }}
        >
          <span>AQI {zone.aqi}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 px-2.5 bg-[#F6F4EF] rounded-xl border border-[#E5E0D5]">
        <div>
          <div className="text-[#4B5B56] text-[10px] uppercase font-semibold">PM2.5</div>
          <div className="font-bold text-[#13201D]">{zone.pm25} µg</div>
        </div>
        <div>
          <div className="text-[#4B5B56] text-[10px] uppercase font-semibold">Wind</div>
          <div className="font-bold text-[#13201D]">{zone.windSpeedKmh} km/h</div>
        </div>
        <div>
          <div className="text-[#4B5B56] text-[10px] uppercase font-semibold">Temp</div>
          <div className="font-bold text-[#13201D]">{zone.temperatureC}°C</div>
        </div>
      </div>

      {zone.inversionRisk && (
        <div className="flex items-center gap-1.5 text-xs text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-300">
          <span aria-hidden="true">⚠️</span>
          <span className="font-semibold">Inversion Trap Active</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => onSelect(zone.zoneId)}
        aria-pressed={isSelected}
        className={`w-full py-2 rounded-xl text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E] ${
          isSelected
            ? 'bg-[#0F766E] text-white'
            : 'bg-[#EFECE5] text-[#13201D] hover:bg-[#E2DDD3]'
        }`}
      >
        {isSelected ? 'Active Sector' : 'Inspect Sector'}
      </button>
    </div>
  );
});
