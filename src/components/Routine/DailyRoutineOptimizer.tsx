// ============================================================
// src/components/Routine/DailyRoutineOptimizer.tsx
// 2-pane GenAI & deterministic daily smog routine studio
// ============================================================

import { memo, useState, useCallback } from 'react';
import { useAppContext } from '@/context/useAppContext';
import { apiService } from '@/services/apiService';
import { buildDeterministicRoutine } from '@/lib/aqiCompute';
import { PersonaSelector } from './PersonaSelector';
import { RoutineMetricsSummary } from './RoutineMetricsSummary';
import { RoutineTimeline } from './RoutineTimeline';

export const DailyRoutineOptimizer = memo(function DailyRoutineOptimizer() {
  const {
    personas,
    activePersona,
    setActivePersona,
    selectedZone,
    language,
    routinePlan,
    setRoutinePlan,
  } = useAppContext();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const plan = await apiService.generateDailyRoutine({
        persona: activePersona,
        zone: selectedZone,
        language,
      });
      setRoutinePlan(plan);
    } catch {
      const fallbackPlan = buildDeterministicRoutine(activePersona, selectedZone, language);
      setRoutinePlan(fallbackPlan);
      setErrorMessage('Backend AI service unreachable. Showing deterministic offline rule engine schedule.');
    } finally {
      setIsLoading(false);
    }
  }, [activePersona, selectedZone, language, setRoutinePlan]);

  return (
    <section aria-label="GenAI Daily Routine and Exposure Optimizer" className="grid grid-cols-1 lg:grid-cols-12 gap-6 fade-in items-start">
      <div className="lg:col-span-5 sutra-card rounded-3xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
            Personalized Smog Shield
          </span>
          <h2 className="text-xl font-black text-[#13201D] mt-1 flex items-center gap-2">
            <span aria-hidden="true">🤖</span> GenAI Daily Routine &amp; Smog Exposure Optimizer
          </h2>
          <p className="text-xs text-[#4B5B56] mt-1 leading-relaxed">
            Pick a family or commuter profile for <strong>{selectedZone.zoneName}</strong> (AQI {selectedZone.aqi}) to generate an hour-by-hour protection plan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full px-5 py-3 rounded-2xl font-bold text-sm bg-[#0F766E] text-white hover:bg-[#0D655E] transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0F766E] flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
              <span>Optimizing with Gemini AI…</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">✨</span>
              <span>Generate Smart Schedule</span>
            </>
          )}
        </button>

        <PersonaSelector
          personas={personas}
          activePersonaId={activePersona.id}
          onSelect={setActivePersona}
        />

        <div aria-live="polite" aria-busy={isLoading} className="sr-only">
          {isLoading ? 'Generating personalized air quality daily schedule with Gemini AI…' : 'Schedule ready.'}
        </div>

        {errorMessage && (
          <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-950 text-xs flex items-center gap-2">
            <span aria-hidden="true">⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      <div className="lg:col-span-7 flex flex-col gap-6">
        {!routinePlan ? (
          <div className="sutra-card rounded-3xl p-8 text-center flex flex-col items-center justify-center gap-3 min-h-[320px]">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-2xl" aria-hidden="true">
              🌬️
            </div>
            <h3 className="text-base font-black text-[#13201D]">
              Ready to build {activePersona.name}&apos;s schedule
            </h3>
            <p className="text-xs text-[#4B5B56] max-w-md leading-relaxed">
              Click <strong>Generate Smart Schedule</strong> to calculate hourly PM2.5 exposure, safe midday windows, and low-cost household routines. Works completely offline with deterministic math.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6 fade-in">
            <RoutineMetricsSummary routinePlan={routinePlan} />
            <RoutineTimeline routinePlan={routinePlan} zoneName={selectedZone.zoneName} />

            <div className="sutra-card rounded-3xl p-5 sm:p-6">
              <h3 className="text-base font-black text-[#13201D] flex items-center gap-2 mb-3">
                <span aria-hidden="true">💡</span> Expert Smog Defense Directives
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#394A45]">
                {routinePlan.generalAdvice.map((advice, i) => (
                  <li key={i} className="flex items-start gap-2 bg-[#F6F4EF] p-3 rounded-xl border border-[#E5E0D5]">
                    <span className="text-[#0F766E] font-black" aria-hidden="true">✔</span>
                    <span>{advice}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
});
