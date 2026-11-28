// ============================================================
// src/components/Community/PledgeCard.tsx
// Community pledge card with participation progress bar
// ============================================================

import { memo } from 'react';
import type { CommunityPledge } from '@/types';

interface PledgeCardProps {
  pledge: CommunityPledge;
  onToggle: (id: string) => void;
  pledgedLabel: string;
  pledgeNowLabel: string;
}

export const PledgeCard = memo(function PledgeCard({
  pledge,
  onToggle,
  pledgedLabel,
  pledgeNowLabel,
}: PledgeCardProps) {
  const progress = Math.min(
    100,
    Math.round((pledge.currentParticipants / pledge.targetParticipants) * 100)
  );

  return (
    <div
      className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 transition-all ${
        pledge.userPledged
          ? 'bg-teal-50/50 border-[#0F766E] ring-1 ring-[#0F766E]/30 shadow-sm'
          : 'sutra-card'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-bold text-[#13201D] text-base leading-snug">
            {pledge.title}
          </h4>
          {pledge.userPledged && (
            <span className="shrink-0 whitespace-nowrap text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
              {pledgedLabel}
            </span>
          )}
        </div>

        <p className="text-xs text-[#4B5B56] mt-2 leading-relaxed">
          {pledge.impactDescription}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-[#4B5B56]">
          <span>
            Participation: <strong className="text-[#13201D]">{pledge.currentParticipants}</strong> / {pledge.targetParticipants} households
          </span>
          <span className="font-black text-[#0F766E]">{progress}%</span>
        </div>

        <div className="w-full h-2.5 bg-[#E2DDD3] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0F766E] transition-all duration-300"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={pledge.currentParticipants}
            aria-valuemin={0}
            aria-valuemax={pledge.targetParticipants}
            aria-label={`${pledge.title} progress`}
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#DCD6CA] mt-1 gap-2">
          <span className="text-xs text-[#4B5B56]">
            Est. Relief: <strong className="text-[#13201D]">~{pledge.estimatedEmissionReductionKg} kg CO₂ / wk</strong>
          </span>

          <button
            type="button"
            onClick={() => onToggle(pledge.id)}
            aria-pressed={pledge.userPledged}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E] ${
              pledge.userPledged
                ? 'bg-[#EFECE5] text-[#13201D] hover:bg-[#E2DDD3] border border-[#DCD6CA]'
                : 'bg-[#0F766E] text-white hover:bg-[#0D655E] shadow-xs'
            }`}
          >
            {pledge.userPledged ? 'Cancel Pledge' : pledgeNowLabel}
          </button>
        </div>
      </div>
    </div>
  );
});
