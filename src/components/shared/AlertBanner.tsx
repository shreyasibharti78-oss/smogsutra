// ============================================================
// src/components/shared/AlertBanner.tsx
// Inline assertive emergency smog alert strip (WCAG role="alert")
// ============================================================

import { memo } from 'react';
import type { CommunityAlert } from '@/types';
import { AlertCard } from './AlertCard';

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
      {alerts.slice(0, 2).map((alert) => (
        <AlertCard key={alert.id} alert={alert} onDismiss={onDismiss} />
      ))}
    </div>
  );
});
