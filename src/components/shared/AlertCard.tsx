// ============================================================
// src/components/shared/AlertCard.tsx
// Reusable assertive smog alert card shared by AlertBanner & CommunityHub
// ============================================================

import { memo } from 'react';
import type { CommunityAlert } from '@/types';

interface AlertCardProps {
  alert: CommunityAlert;
  onDismiss: (id: string) => void;
  dismissLabel?: string;
}

export const AlertCard = memo(function AlertCard({
  alert,
  onDismiss,
  dismissLabel = '✕',
}: AlertCardProps) {
  const isEmergency = alert.severity === 'emergency';

  return (
    <div
      className={`p-3.5 rounded-2xl border border-l-4 shadow-xs transition-all ${
        isEmergency
          ? 'bg-red-50 border-red-200 border-l-red-700 text-red-950'
          : 'bg-amber-50 border-amber-200 border-l-amber-600 text-amber-950'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="text-base mt-0.5" aria-hidden="true">
            {isEmergency ? '🚨' : '⚠️'}
          </span>
          <div>
            <span
              className={`inline-block text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                isEmergency
                  ? 'bg-red-100 text-red-900 border-red-300'
                  : 'bg-amber-100 text-amber-900 border-amber-300'
              }`}
            >
              {alert.zone}
            </span>
            <h4 className="font-bold text-sm text-[#13201D] mt-1 leading-snug">
              {alert.headline}
            </h4>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(alert.id)}
          aria-label={`Dismiss alert for ${alert.zone}`}
          className="shrink-0 text-[#4B5B56] hover:text-[#13201D] hover:bg-black/5 px-2.5 py-1 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
        >
          {dismissLabel}
        </button>
      </div>
      <p className="text-xs text-[#394A45] mt-1.5 leading-relaxed">
        {alert.instructions}
      </p>
    </div>
  );
});
