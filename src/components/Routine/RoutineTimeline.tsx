// ============================================================
// src/components/Routine/RoutineTimeline.tsx
// Vertical editorial timeline rail for hour-by-hour smog exposure
// ============================================================

import { memo } from 'react';
import type { DailyRoutinePlan } from '@/types';

interface RoutineTimelineProps {
  routinePlan: DailyRoutinePlan;
  zoneName: string;
}

export const RoutineTimeline = memo(function RoutineTimeline({
  routinePlan,
  zoneName,
}: RoutineTimelineProps) {
  return (
    <div className="sutra-card rounded-3xl p-5 sm:p-6 flex flex-col gap-4">
      <div>
        <h3 className="text-lg font-black text-[#13201D] flex items-center gap-2">
          <span aria-hidden="true">📅</span> Hour-by-Hour Exposure &amp; Routine Timeline
        </h3>
        <p className="text-xs text-[#4B5B56] mt-0.5">
          Tailored for {routinePlan.persona} in {zoneName}
        </p>
      </div>

      <div className="relative pl-5 border-l-2 border-[#DCD6CA] flex flex-col gap-3">
        {routinePlan.hourlySchedule.map((slot) => {
          const isOutdoor = slot.recommendation === 'safe-outdoor';
          const isIndoorOnly = slot.recommendation === 'indoor-only';

          return (
            <div
              key={slot.hour}
              className={`relative p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isIndoorOnly
                  ? 'bg-red-50/70 border-red-200'
                  : isOutdoor
                  ? 'bg-teal-50/70 border-teal-200'
                  : 'bg-[#F6F4EF] border-[#E2DDD3]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute -left-[27px] top-5 w-3 h-3 rounded-full border-2 border-white ${
                  isIndoorOnly ? 'bg-red-700' : isOutdoor ? 'bg-[#0F766E]' : 'bg-amber-600'
                }`}
              />

              <div className="flex items-center gap-3 min-w-[140px]">
                <span className="text-sm font-black text-[#13201D] font-mono bg-white px-2.5 py-1 rounded-lg border border-[#DCD6CA]">
                  {slot.timeLabel}
                </span>
                <span
                  className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border whitespace-nowrap ${
                    isIndoorOnly
                      ? 'bg-red-100 text-red-900 border-red-300'
                      : isOutdoor
                      ? 'bg-teal-100 text-teal-900 border-teal-300'
                      : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}
                >
                  {slot.recommendation.replace('-', ' ')}
                </span>
              </div>

              <div className="flex-1">
                <h4 className="font-bold text-[#13201D] text-sm">{slot.activity}</h4>
                <p className="text-xs text-[#4B5B56] mt-0.5 leading-relaxed">{slot.healthImpactNotes}</p>
              </div>

              <div className="flex items-center gap-4 text-xs shrink-0 sm:justify-end">
                <div>
                  <div className="text-[#4B5B56] text-[10px] font-semibold">Pred. AQI</div>
                  <div className="font-black text-[#13201D]">{slot.predictedAQI}</div>
                </div>
                <div>
                  <div className="text-[#4B5B56] text-[10px] font-semibold">Inversion</div>
                  <div
                    className={`font-black capitalize ${
                      slot.inversionLikelihood === 'high' ? 'text-red-800' : 'text-[#0F766E]'
                    }`}
                  >
                    {slot.inversionLikelihood}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
