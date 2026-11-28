// ============================================================
// src/components/Community/CommunityHub.tsx
// Neighborhood collective pledges, live emission offsets, and advisories
// ============================================================

import { memo, useState, useMemo, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import { calculateCommunityOffset } from '@/lib/aqiCompute';
import { apiService } from '@/services/apiService';
import { TRANSLATIONS } from '@/lib/constants';
import { PledgeCard } from './PledgeCard';

export const CommunityHub = memo(function CommunityHub() {
  const {
    pledges,
    togglePledge,
    alerts,
    dismissAlert,
    selectedZone,
    language,
  } = useAppContext();

  const [aiAdvisory, setAiAdvisory] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const collectiveMetrics = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of pledges) {
      counts[p.category] = p.currentParticipants;
    }
    return calculateCommunityOffset(counts);
  }, [pledges]);

  const handleGenerateAdvisory = useCallback(async () => {
    setIsGenerating(true);
    try {
      const advisory = await apiService.generateEmergencyAdvisory(selectedZone, language);
      setAiAdvisory(advisory);
    } catch {
      setAiAdvisory(
        `URGENT NOTICE for ${selectedZone.zoneName}: AQI is ${selectedZone.aqi}. Please activate indoor filtration, seal doors, and assist vulnerable neighbors.`
      );
    } finally {
      setIsGenerating(false);
    }
  }, [selectedZone, language]);

  return (
    <section aria-label="Community Action and Collective Impact Hub" className="flex flex-col gap-6 fade-in">
      {/* Top Collective Impact Banner */}
      <div className="rounded-3xl p-6 bg-[#13201D] text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md">
        <div>
          <span className="text-[11px] uppercase font-extrabold tracking-wider text-teal-300">
            Collective Neighborhood Resilience Impact
          </span>
          <h2 className="text-2xl font-black text-white mt-1">
            Community Smog Abatement Dashboard
          </h2>
          <p className="text-xs text-slate-200 mt-1 max-w-xl leading-relaxed">
            When neighbors curb backyard biomass burning, coordinate carpools, and wet-sweep streets, local PM2.5 falls by up to 28%.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex gap-3 sm:gap-4 w-full md:w-auto">
          <div className="bg-white/10 border border-white/20 rounded-2xl p-4 text-center sm:min-w-[145px]">
            <span className="text-[10px] text-teal-200 uppercase font-bold">CO₂ Prevented</span>
            <div className="text-2xl sm:text-3xl font-black text-white mt-1 whitespace-nowrap">
              {collectiveMetrics.totalCo2Kg} <span className="text-xs text-teal-200">kg</span>
            </div>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-2xl p-4 text-center sm:min-w-[145px]">
            <span className="text-[10px] text-sky-200 uppercase font-bold">PM2.5 Averted</span>
            <div className="text-2xl sm:text-3xl font-black text-white mt-1 whitespace-nowrap">
              {collectiveMetrics.totalPm25Grams} <span className="text-xs text-sky-200">g</span>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Smog Hazard Advisories & Generator */}
      <div className="sutra-card rounded-3xl p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-[#13201D] flex items-center gap-2">
              <span aria-hidden="true">📢</span> Multilingual Emergency Smog Advisories
            </h3>
            <p className="text-xs text-[#4B5B56] mt-0.5">
              Automated public broadcast generator for resident associations and school coordinators.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateAdvisory}
            disabled={isGenerating}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#0D655E] transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E] disabled:opacity-50"
          >
            {isGenerating ? 'Synthesizing Broadcast…' : 'Generate Localized Advisory'}
          </button>
        </div>

        {aiAdvisory && (
          <div
            role="region"
            aria-label="Generated community advisory"
            className={`p-4 bg-[#F6F4EF] border border-[#DCD6CA] rounded-2xl text-[#13201D] text-sm leading-relaxed ${
              language === 'ar' ? 'font-arabic text-right' : ''
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-black text-[#0F766E] mb-1.5">
              <span aria-hidden="true">📡</span>
              <span>Official SmogSutra Broadcast ({language.toUpperCase()}):</span>
            </div>
            <p>{aiAdvisory}</p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              role="alert"
              aria-live="assertive"
              className={`p-4 rounded-2xl border border-l-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                alert.severity === 'emergency'
                  ? 'bg-red-50 border-red-200 border-l-red-700 text-red-950'
                  : 'bg-amber-50 border-amber-200 border-l-amber-600 text-amber-950'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl" aria-hidden="true">
                  {alert.severity === 'emergency' ? '🚨' : '⚠️'}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-[#DCD6CA] text-[#13201D]">
                      {alert.zone}
                    </span>
                    <h4 className="font-bold text-sm text-[#13201D]">{alert.headline}</h4>
                  </div>
                  <p className="text-xs text-[#394A45] mt-1">{alert.instructions}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => dismissAlert(alert.id)}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white hover:bg-[#EFECE5] border border-[#DCD6CA] text-[#13201D] self-end sm:self-center focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              >
                Acknowledge
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Community Action Pledges Grid */}
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-lg font-black text-[#13201D] flex items-center gap-2">
            <span aria-hidden="true">🤝</span> Neighborhood Emission Reduction Pledges
          </h3>
          <p className="text-xs text-[#4B5B56] mt-0.5">
            Join collective community pacts to cut winter smoke, dust, and commuter exhaust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pledges.map((pledge) => (
            <PledgeCard
              key={pledge.id}
              pledge={pledge}
              onToggle={togglePledge}
              pledgedLabel={t.pledged || 'Pledged Active'}
              pledgeNowLabel={t.pledgeNow || 'Take the Pledge'}
            />
          ))}
        </div>
      </div>
    </section>
  );
});
