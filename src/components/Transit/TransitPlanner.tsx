// ============================================================
// src/components/Transit/TransitPlanner.tsx
// Multi-modal route exposure calculator & Dijkstra clean-corridor pathfinder
// ============================================================

import { memo, useCallback } from 'react';
import { useExposureRouting } from '@/hooks/useExposureRouting';
import { useAppContext } from '@/context/AppContext';
import { TransitComparisonTable } from './TransitComparisonTable';

export const TransitPlanner = memo(function TransitPlanner() {
  const { selectedZone } = useAppContext();
  const {
    nodes,
    originId,
    destinationId,
    setOrigin,
    setDestination,
    lowestExposureResult,
    pathNodes,
    routeDistanceKm,
    modalComparisons,
  } = useExposureRouting();

  const handleSwap = useCallback(() => {
    const prevOrigin = originId;
    setOrigin(destinationId);
    setDestination(prevOrigin);
  }, [originId, destinationId, setOrigin, setDestination]);

  return (
    <section aria-label="Low-Emission Commute & Transit Planner" className="flex flex-col gap-6 fade-in">
      {/* Route Pathfinder Card */}
      <div className="sutra-card rounded-3xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
              Dijkstra Clean-Corridor Router
            </span>
            <h2 className="text-xl font-black text-[#13201D] mt-0.5 flex items-center gap-2">
              <span aria-hidden="true">🚇</span> Low-Exposure Commute &amp; Transit Path Optimizer
            </h2>
            <p className="text-xs text-[#4B5B56] mt-1">
              Identifies subterranean metro &amp; green-link corridors to bypass surface diesel bottlenecks.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap origin and destination waypoints"
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EFECE5] hover:bg-[#E2DDD3] text-[#13201D] border border-[#DCD6CA] transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
          >
            ⇄ Swap Route
          </button>
        </div>

        {/* Origin / Destination Waypoints */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="origin-select" className="text-xs font-bold text-[#13201D]">
              Commute Origin Waypoint:
            </label>
            <select
              id="origin-select"
              value={originId}
              onChange={(e) => setOrigin(e.target.value)}
              className="bg-[#F6F4EF] border border-[#DCD6CA] rounded-xl px-3 py-2.5 text-sm font-medium text-[#13201D] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            >
              {nodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name} {node.isCleanCorridor ? '(Clean Corridor)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="destination-select" className="text-xs font-bold text-[#13201D]">
              Destination Waypoint:
            </label>
            <select
              id="destination-select"
              value={destinationId}
              onChange={(e) => setDestination(e.target.value)}
              className="bg-[#F6F4EF] border border-[#DCD6CA] rounded-xl px-3 py-2.5 text-sm font-medium text-[#13201D] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            >
              {nodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name} {node.isCleanCorridor ? '(Clean Corridor)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Lowest Exposure Path Breadcrumbs */}
        {lowestExposureResult && (
          <div className="bg-[#F6F4EF] border border-[#DCD6CA] rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-[#0F766E] uppercase tracking-wider">
                Optimal Clean-Air Trajectory (Exposure Cost: {lowestExposureResult.totalExposure})
              </span>
              <span className="text-xs text-[#4B5B56] font-semibold">
                Distance: <strong className="text-[#13201D]">{routeDistanceKm} km</strong>
              </span>
            </div>

            <nav aria-label="Lowest pollution route steps">
              <ol className="flex flex-wrap items-center gap-2 text-xs">
                {pathNodes.map((n, idx) => (
                  <li key={n.id} className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1.5 rounded-xl font-bold border flex items-center gap-1.5 ${
                        n.isMetro
                          ? 'bg-sky-50 text-sky-900 border-sky-300'
                          : n.isCleanCorridor
                          ? 'bg-teal-50 text-teal-900 border-teal-300'
                          : 'bg-white text-[#13201D] border-[#DCD6CA]'
                      }`}
                    >
                      <span aria-hidden="true">{n.isMetro ? '🚇' : n.isCleanCorridor ? '🌲' : '📍'}</span>
                      <span>{n.name}</span>
                    </span>
                    {idx < pathNodes.length - 1 && (
                      <span className="text-[#4B5B56] font-black" aria-hidden="true">→</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        )}
      </div>

      {/* Multi-Modal Comparison Table */}
      <div className="sutra-card rounded-3xl p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-[#13201D] flex items-center gap-2">
              <span aria-hidden="true">⚖️</span> Multi-Modal Exposure &amp; Carbon Comparison
            </h3>
            <p className="text-xs text-[#4B5B56] mt-0.5">
              Evaluated against ambient air quality in <strong>{selectedZone.zoneName}</strong> (AQI {selectedZone.aqi})
            </p>
          </div>
          <span className="text-xs text-[#4B5B56] font-semibold">
            Trip Length: <strong className="text-[#13201D]">{routeDistanceKm} km</strong>
          </span>
        </div>

        <TransitComparisonTable modalComparisons={modalComparisons} />
      </div>
    </section>
  );
});
