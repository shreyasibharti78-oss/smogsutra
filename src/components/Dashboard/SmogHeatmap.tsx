// ============================================================
// src/components/Dashboard/SmogHeatmap.tsx
// Pure SVG Spatial Smog Heatmap with WCAG SC 1.1.1 Twin Representation
// ============================================================

import { memo } from 'react';
import type { UrbanZone } from '@/types';
import { getAQIColor } from '@/lib/aqiCompute';

interface SmogHeatmapProps {
  zones: UrbanZone[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
}

const NODE_COORDINATES = [
  { cx: 300, cy: 160 },
  { cx: 160, cy: 75 },
  { cx: 450, cy: 90 },
  { cx: 460, cy: 235 },
  { cx: 170, cy: 230 },
];

export const SmogHeatmap = memo(function SmogHeatmap({
  zones,
  selectedZoneId,
  onSelectZone,
}: SmogHeatmapProps) {
  return (
    <div className="lg:col-span-7 sutra-card rounded-3xl p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[#13201D] flex items-center gap-2">
            <span aria-hidden="true">🗺️</span> Urban Smog Heatmap &amp; Dispersion Grid
          </h2>
          <p className="text-xs text-[#4B5B56] mt-0.5">
            Click any monitoring sector pin to inspect hyperlocal telemetry
          </p>
        </div>
      </div>

      {/* WCAG SC 1.1.1 Twin Representation Rule: Textual equivalent */}
      <ul className="sr-only" aria-label="Urban air quality heatmap description">
        {zones.map((zone) => (
          <li key={zone.zoneId}>
            Sector {zone.zoneName}: AQI is {zone.aqi}, Category {zone.category},
            PM2.5 is {zone.pm25} micrograms per cubic meter,
            dominant pollutant is {zone.dominantPollutant},
            inversion risk is {zone.inversionRisk ? 'Active hazard' : 'Normal atmospheric mixing'}.
          </li>
        ))}
      </ul>

      {/* Native SVG Heatmap Canvas */}
      <div className="w-full bg-[#EFECE5] rounded-2xl border border-[#DCD6CA] p-3 overflow-hidden relative">
        <svg
          viewBox="0 0 600 320"
          aria-hidden="true"
          role="presentation"
          className="w-full h-auto max-h-[340px]"
        >
          <defs>
            <linearGradient id="smogPaperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8F6F0" />
              <stop offset="100%" stopColor="#EAE4D7" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="600" height="320" fill="url(#smogPaperGrad)" rx="12" />
          {[60, 120, 180, 240].map((y) => (
            <line key={`grid-h-${y}`} x1="20" y1={y} x2="580" y2={y} stroke="#CFC8B8" strokeWidth="0.75" strokeDasharray="3 3" />
          ))}
          {[120, 240, 360, 480].map((x) => (
            <line key={`grid-v-${x}`} x1={x} y1="20" x2={x} y2="300" stroke="#CFC8B8" strokeWidth="0.75" strokeDasharray="3 3" />
          ))}

          {/* Atmospheric Wind Flow Contours */}
          <g stroke="#0F766E" strokeWidth="1.2" opacity="0.28">
            <path d="M 50 40 Q 150 20 250 50 T 450 40" fill="none" strokeDasharray="5 4" />
            <path d="M 100 160 Q 250 140 380 170 T 550 150" fill="none" strokeDasharray="5 4" />
            <path d="M 80 270 Q 220 250 360 280 T 520 260" fill="none" strokeDasharray="5 4" />
          </g>

          {/* Zone Nodes */}
          {zones.map((zone, idx) => {
            const pos = NODE_COORDINATES[idx] || { cx: 200 + idx * 60, cy: 150 };
            const color = getAQIColor(zone.aqi);
            const isSelected = zone.zoneId === selectedZoneId;

            return (
              <g key={zone.zoneId} className="cursor-pointer" onClick={() => onSelectZone(zone.zoneId)}>
                {zone.aqi > 200 && (
                  <circle cx={pos.cx} cy={pos.cy} r="34" fill="none" stroke={color} strokeWidth="1.5" opacity="0.35" className="animate-ping" />
                )}
                {isSelected && (
                  <circle cx={pos.cx} cy={pos.cy} r="30" fill="none" stroke="#0F766E" strokeWidth="2.5" strokeDasharray="4 2" />
                )}
                <circle cx={pos.cx} cy={pos.cy} r="22" fill="#FFFFFF" stroke={color} strokeWidth="4" />
                <text x={pos.cx} y={pos.cy + 4} textAnchor="middle" fill="#13201D" fontSize="12" fontWeight="800">
                  {zone.aqi}
                </text>
                <text x={pos.cx} y={pos.cy + 37} textAnchor="middle" fill="#13201D" fontSize="11" fontWeight="700">
                  {zone.zoneName.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5B56] pt-2 border-t border-[#E5E0D5]">
        <span className="font-semibold">EPA Breakpoints:</span>
        <div className="flex flex-wrap items-center gap-3 font-semibold">
          <span className="flex items-center gap-1 text-emerald-800">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Good (0–50)
          </span>
          <span className="flex items-center gap-1 text-amber-800">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Moderate (51–100)
          </span>
          <span className="flex items-center gap-1 text-orange-800">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Unhealthy (101–200)
          </span>
          <span className="flex items-center gap-1 text-purple-900">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" /> Severe (201+)
          </span>
        </div>
      </div>
    </div>
  );
});
