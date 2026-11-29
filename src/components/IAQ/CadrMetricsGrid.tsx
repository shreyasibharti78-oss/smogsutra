// ============================================================
// src/components/IAQ/CadrMetricsGrid.tsx
// Room CADR target, effective ACH, and 80% clearance time readout cards
// ============================================================

import { memo } from 'react';

interface CadrMetricsGridProps {
  requiredCadrM3H: number;
  roomVolumeM3: number;
  ceilingHeightMeters: number;
  effectiveAch: number;
  purificationTimeMins: number;
}

export const CadrMetricsGrid = memo(function CadrMetricsGrid({
  requiredCadrM3H,
  roomVolumeM3,
  ceilingHeightMeters,
  effectiveAch,
  purificationTimeMins,
}: CadrMetricsGridProps) {
  return (
    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className="bg-[#F6F4EF] border border-[#DCD6CA] rounded-2xl p-4 flex flex-col justify-between">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4B5B56]">
          Target CADR (4 ACH)
        </span>
        <div className="text-2xl font-black text-[#13201D] mt-2">
          {requiredCadrM3H} <span className="text-xs font-semibold text-[#4B5B56]">m³/h</span>
        </div>
        <p className="text-[11px] text-[#4B5B56] mt-2">
          Volume: {roomVolumeM3} m³ ({ceilingHeightMeters}m ceiling).
        </p>
      </div>

      <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex flex-col justify-between">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F766E]">
          Effective Air Changes
        </span>
        <div className="text-2xl font-black text-[#0F766E] mt-2">
          {effectiveAch} <span className="text-xs font-semibold text-[#394A45]">ACH</span>
        </div>
        <p className="text-[11px] text-[#394A45] mt-2">
          {effectiveAch >= 4 ? '✅ Meets clean-room target.' : '⚠️ Below 4 ACH target.'}
        </p>
      </div>

      <div className="bg-[#F6F4EF] border border-[#DCD6CA] rounded-2xl p-4 flex flex-col justify-between">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4B5B56]">
          80% Clean Time
        </span>
        <div className="text-2xl font-black text-sky-800 mt-2">
          {purificationTimeMins > 120 ? 'No Purifier' : `${purificationTimeMins} mins`}
        </div>
        <p className="text-[11px] text-[#4B5B56] mt-2">
          Time to clear 80% of indoor PM2.5.
        </p>
      </div>
    </div>
  );
});
