// ============================================================
// src/components/IAQ/DIYHackGrid.tsx
// Low-Cost & DIY Indoor Air Purification Hack Cards
// ============================================================

import { memo } from 'react';
import { DIY_HACKS } from '@/lib/constants';

export const DIYHackGrid = memo(function DIYHackGrid() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-lg font-black text-[#13201D] flex items-center gap-2">
          <span aria-hidden="true">💡</span> Low-Cost &amp; DIY Indoor Air Purification Hacks
        </h3>
        <p className="text-xs text-[#4B5B56] mt-0.5">
          Practical, zero-cost and budget household fixes proven to cut indoor PM2.5 without expensive hardware.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DIY_HACKS.map((hack) => (
          <div
            key={hack.id}
            className="sutra-card rounded-2xl p-5 flex flex-col justify-between gap-3 hover:border-[#0F766E]/60 transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-bold text-[#13201D] text-sm leading-snug">{hack.title}</h4>
                <span className="shrink-0 whitespace-nowrap text-[10px] font-black px-2.5 py-0.5 rounded-full bg-teal-50 text-[#0F766E] border border-teal-300">
                  {hack.costRating}
                </span>
              </div>
              <div className="text-xs text-[#0F766E] font-bold mt-1">
                Clean Air Output: {hack.cadrDelivery}
              </div>
              <div className="text-xs text-[#13201D] mt-2">
                <strong>Materials:</strong> {hack.materials}
              </div>
              <p className="text-xs text-[#4B5B56] mt-2 leading-relaxed">
                {hack.instructions}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EFECE5] text-[11px] text-sky-900 font-bold">
              🎯 {hack.efficiencyBonus}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
