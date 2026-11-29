// ============================================================
// src/components/Dashboard/AirTelemetryDashboard.tsx
// Hyperlocal AQI telemetry dashboard orchestrating hero dial, heatmap & sectors
// ============================================================

import { memo } from 'react';
import { useAirAnalytics } from '@/hooks/useAirAnalytics';
import { ZoneCard } from '@/components/shared/ZoneCard';
import { AqiHeroCard } from './AqiHeroCard';
import { PollutantPanel } from './PollutantPanel';
import { SmogHeatmap } from './SmogHeatmap';

export const AirTelemetryDashboard = memo(function AirTelemetryDashboard() {
  const {
    zones,
    currentZone,
    selectedZoneId,
    setSelectedZoneId,
    aqiCategory,
    aqiColor,
    inversionStatus,
    pollutantBreakdown,
    simulateSmogSpike,
    simulateCleanDispersion,
  } = useAirAnalytics();

  return (
    <section aria-label="Hyperlocal AQI Telemetry Dashboard" className="flex flex-col gap-6 fade-in">
      <AqiHeroCard
        zone={currentZone}
        aqiCategory={aqiCategory}
        aqiColor={aqiColor}
        inversionStatus={inversionStatus}
        onSimulateSpike={simulateSmogSpike}
        onSimulateClean={simulateCleanDispersion}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SmogHeatmap
          zones={zones}
          selectedZoneId={selectedZoneId}
          onSelectZone={setSelectedZoneId}
        />
        <PollutantPanel
          zoneName={currentZone.zoneName}
          pollutantBreakdown={pollutantBreakdown}
        />
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-base font-black text-[#13201D] flex items-center gap-2">
          <span aria-hidden="true">🏙️</span> Monitored Urban Sectors ({zones.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {zones.map((zone) => (
            <ZoneCard
              key={zone.zoneId}
              zone={zone}
              isSelected={zone.zoneId === selectedZoneId}
              onSelect={setSelectedZoneId}
            />
          ))}
        </div>
      </div>
    </section>
  );
});
