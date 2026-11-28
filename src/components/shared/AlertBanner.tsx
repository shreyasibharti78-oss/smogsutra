// ============================================================
// src/components/shared/AlertBanner.tsx
// Inline assertive emergency smog alert strip (WCAG role="alert")
// ============================================================

import { memo } from 'react';
import type { CommunityAlert } from '@/types';

interface AlertBannerProps {
  alerts: CommunityAlert[];
  onDismiss: (id: string) => void;
}

export const AlertBanner = memo(function AlertBanner({
  alerts,
  onDismiss,
}: AlertBannerProps) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="false"
      className="max-w-7xl w-full mx-auto px-4 pt-4 grid grid-cols-1 md:grid-cols-2 gap-3"
    >
      {alerts.slice(0, 2).map((alert) => {
        const isEmergency = alert.severity === 'emergency';
        return (
          <div
            key={alert.id}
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
                className="text-[#4B5B56] hover:text-[#13201D] hover:bg-black/5 px-2 py-1 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[#394A45] mt-1.5 leading-relaxed">
              {alert.instructions}
            </p>
          </div>
        );
      })}
    </div>
  );
});
