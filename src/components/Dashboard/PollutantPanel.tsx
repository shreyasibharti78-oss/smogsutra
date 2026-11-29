// ============================================================
// src/components/Dashboard/PollutantPanel.tsx
// Multi-parameter gas and particulate sparklines panel
// ============================================================

import { memo } from 'react';
import { Sparkline } from '@/components/shared/Sparkline';
import type { PollutantType } from '@/types';

export interface PollutantMetricItem {
  type: PollutantType;
  unit: string;
  current: number;
  threshold: number;
  history: number[];
  status: string;
}

interface PollutantPanelProps {
  zoneName: string;
  pollutantBreakdown: PollutantMetricItem[];
}

function getStatusBadgeClass(status: string): string {
  if (status === 'Hazardous' || status === 'Critical') {
    return 'bg-red-100 text-red-900 border-red-300';
  }
  if (status === 'Unhealthy' || status === 'Moderate') {
    return 'bg-amber-100 text-amber-900 border-amber-300';
  }
  return 'bg-teal-100 text-teal-900 border-teal-300';
}

export const PollutantPanel = memo(function PollutantPanel({
  zoneName,
  pollutantBreakdown,
}: PollutantPanelProps) {
  return (
    <div className="lg:col-span-5 sutra-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div>
        <h2 className="text-lg font-black text-[#13201D] flex items-center gap-2">
          <span aria-hidden="true">📈</span> Pollutant Trend Sparklines
        </h2>
        <p className="text-xs text-[#4B5B56] mt-0.5">
          Multi-parameter gas &amp; particulate telemetry ({zoneName})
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
                <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getStatusBadgeClass(pollutant.status)}`}>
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
  );
});
