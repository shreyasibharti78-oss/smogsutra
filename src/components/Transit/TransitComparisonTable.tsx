// ============================================================
// src/components/Transit/TransitComparisonTable.tsx
// Multi-modal transit comparison table with health risk & dose indicators
// ============================================================

import { memo } from 'react';
import type { TransitRouteComparison } from '@/types';

interface TransitComparisonTableProps {
  modalComparisons: TransitRouteComparison[];
}

export const TransitComparisonTable = memo(function TransitComparisonTable({
  modalComparisons,
}: TransitComparisonTableProps) {
  const maxDose = Math.max(...modalComparisons.map((m) => m.pm25ExposureDoseUg), 1);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs text-[#13201D] border-collapse">
        <caption className="sr-only">
          Comparison of transit modes by duration, PM2.5 exposure dose, carbon emissions, and health risk
        </caption>
        <thead>
          <tr className="border-b border-[#DCD6CA] text-[#4B5B56] uppercase text-[10px] tracking-wider bg-[#F6F4EF]">
            <th scope="col" className="py-3 px-3 rounded-tl-xl">Transit Mode</th>
            <th scope="col" className="py-3 px-3">Duration</th>
            <th scope="col" className="py-3 px-3">PM2.5 Inhaled Dose</th>
            <th scope="col" className="py-3 px-3">CO₂ Footprint</th>
            <th scope="col" className="py-3 px-3">Health Risk</th>
            <th scope="col" className="py-3 px-3 rounded-tr-xl">Clinical Advisory</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EFECE5]">
          {modalComparisons.map((item) => {
            const dosePct = Math.min(100, Math.round((item.pm25ExposureDoseUg / maxDose) * 100));
            return (
              <tr
                key={item.mode}
                className={`hover:bg-[#F6F4EF]/80 transition-colors ${
                  item.isRecommended ? 'bg-teal-50/70 font-semibold' : ''
                }`}
              >
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2">
                    {item.isRecommended && (
                      <span
                        className="w-2 h-2 rounded-full bg-[#0F766E] shrink-0"
                        title="Recommended Option"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-bold text-[#13201D]">{item.modeLabel}</span>
                  </div>
                </td>
                <td className="py-3.5 px-3 whitespace-nowrap font-medium">{item.durationMinutes} mins</td>
                <td className="py-3.5 px-3 min-w-[130px]">
                  <div className="font-mono font-black">
                    <span
                      className={
                        item.pm25ExposureDoseUg > 40
                          ? 'text-red-800'
                          : item.pm25ExposureDoseUg > 20
                          ? 'text-amber-800'
                          : 'text-[#0F766E]'
                      }
                    >
                      {item.pm25ExposureDoseUg} µg
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#EFECE5] rounded-full overflow-hidden mt-1" aria-hidden="true">
                    <div
                      className={`h-full rounded-full ${
                        item.pm25ExposureDoseUg > 40
                          ? 'bg-red-700'
                          : item.pm25ExposureDoseUg > 20
                          ? 'bg-amber-600'
                          : 'bg-[#0F766E]'
                      }`}
                      style={{ width: `${dosePct}%` }}
                    />
                  </div>
                </td>
                <td className="py-3.5 px-3 whitespace-nowrap font-medium">{item.co2EmissionsKg} kg</td>
                <td className="py-3.5 px-3">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                      item.healthRiskRating === 'severe'
                        ? 'bg-red-100 text-red-900 border-red-300'
                        : item.healthRiskRating === 'moderate'
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : item.healthRiskRating === 'low'
                        ? 'bg-sky-100 text-sky-900 border-sky-300'
                        : 'bg-teal-100 text-teal-900 border-teal-300'
                    }`}
                  >
                    {item.healthRiskRating}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-[#4B5B56] max-w-xs leading-relaxed">{item.advisory}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
});
