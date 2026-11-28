// ============================================================
// src/components/IAQ/WindowSchedule.tsx
// Smart Inversion-Aware Window Ventilation Schedule
// ============================================================

import { memo } from 'react';

interface WindowScheduleProps {
  currentAqi: number;
}

export const WindowSchedule = memo(function WindowSchedule({ currentAqi }: WindowScheduleProps) {
  return (
    <div className="sutra-card rounded-3xl p-5 sm:p-6 flex flex-col gap-3">
      <h3 className="text-base font-black text-[#13201D] flex items-center gap-2">
        <span aria-hidden="true">🪟</span> Smart Inversion-Aware Window Ventilation Schedule
      </h3>
      <p className="text-xs text-[#4B5B56]">
        Tailored to current outdoor AQI (<strong>{currentAqi}</strong>) and boundary layer dynamics.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mt-1">
        <div className="bg-red-50 border border-red-200 border-l-4 border-l-red-700 rounded-2xl p-4">
          <span className="text-[10px] font-black uppercase tracking-wider text-red-900 block">
            Morning Inversion Lock (6:00 AM – 10:30 AM)
          </span>
          <strong className="text-[#13201D] text-sm block mt-1">Windows Tightly Latched</strong>
          <p className="text-[#394A45] text-[11px] mt-1 leading-relaxed">
            Cold morning air traps vehicular soot at ground level. Keep doors sealed and place damp towel draft stoppers.
          </p>
        </div>

        <div className="bg-teal-50 border border-teal-200 border-l-4 border-l-[#0F766E] rounded-2xl p-4">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#0F766E] block">
            Optimal Flush Window (1:30 PM – 3:30 PM)
          </span>
          <strong className="text-[#13201D] text-sm block mt-1">Crack Opposing Windows (15 mins)</strong>
          <p className="text-[#394A45] text-[11px] mt-1 leading-relaxed">
            Solar warmth breaks the surface inversion cap, allowing brief cross-ventilation to flush indoor CO₂.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 border-l-4 border-l-amber-600 rounded-2xl p-4">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block">
            Evening Rush Trap (5:30 PM – 9:00 PM)
          </span>
          <strong className="text-[#13201D] text-sm block mt-1">Seal Perimeter &amp; Filter</strong>
          <p className="text-[#394A45] text-[11px] mt-1 leading-relaxed">
            Evening commute traffic and cooling air cause secondary particulate settling near street-facing rooms.
          </p>
        </div>
      </div>
    </div>
  );
});
