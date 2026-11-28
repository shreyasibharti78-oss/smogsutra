// ============================================================
// src/components/Routine/DailyRoutineOptimizer.tsx
// 2-pane GenAI & deterministic daily smog routine studio
// ============================================================

import { memo, useState, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import { apiService } from '@/services/apiService';
import { buildDeterministicRoutine } from '@/lib/aqiCompute';
import type { PersonaProfile } from '@/types';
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
    } catch (err: unknown) {
      console.error('Failed to generate routine via API, using offline rule engine:', err);
      const fallbackPlan = buildDeterministicRoutine(activePersona, selectedZone, language);
      setRoutinePlan(fallbackPlan);
      setErrorMessage('Backend AI service unreachable. Showing deterministic offline rule engine schedule.');
    } finally {
      setIsLoading(false);
    }
  }, [activePersona, selectedZone, language, setRoutinePlan]);

  return (
    <section aria-label="GenAI Daily Routine and Exposure Optimizer" className="grid grid-cols-1 lg:grid-cols-12 gap-6 fade-in items-start">
      {/* Left Rail: Persona Selector & Generate Action */}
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

        <fieldset className="flex flex-col gap-2.5">
          <legend className="text-xs font-bold text-[#13201D] mb-1">
            Target Family &amp; Commuter Persona:
          </legend>
          <div className="flex flex-col gap-2.5">
            {personas.map((p: PersonaProfile) => {
              const isSelected = p.id === activePersona.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActivePersona(p)}
                  className={`p-3.5 rounded-2xl border text-left transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E] ${
                    isSelected
                      ? 'bg-teal-50/80 border-[#0F766E] ring-2 ring-[#0F766E]/20'
                      : 'bg-[#F6F4EF] border-[#DCD6CA] hover:border-[#0F766E]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#13201D]">{p.name}</span>
                    <span
                      className={`shrink-0 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                        p.sensitivityLevel === 'high'
                          ? 'bg-red-100 text-red-900 border-red-300'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}
                    >
                      {p.sensitivityLevel} Risk
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5B56] mt-1 leading-relaxed">
                    {p.description}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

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

      {/* Right Pane: Schedule Results or Ready Placeholder */}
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
            {/* Engine Status & Disclosure Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  routinePlan.source === 'gemini'
                    ? 'bg-sky-50 text-sky-900 border-sky-300'
                    : 'bg-white text-[#13201D] border-[#DCD6CA]'
                }`}
              >
                <span aria-hidden="true">{routinePlan.source === 'gemini' ? '✨' : '⚙️'}</span>
                <span>
                  {routinePlan.source === 'gemini' ? (routinePlan.model || 'Gemini 3.8 Flash') : 'Offline rule engine'}
                  {routinePlan.cached ? ' (cached)' : ''}
                </span>
              </span>

              <details className="text-xs text-[#4B5B56]">
                <summary className="cursor-pointer font-semibold hover:text-[#13201D] focus:outline-none focus:ring-2 focus:ring-[#0F766E] rounded px-1">
                  How the numbers work
                </summary>
                <p className="mt-1 max-w-xl text-[11px] text-[#13201D] bg-white border border-[#DCD6CA] rounded-xl p-2.5 shadow-xs">
                  All doses, AQI dispersion factors, CADR targets (4 ACH), and carbon offsets are computed deterministically using US-EPA breakpoints and mass-balance equations (see <code>README.md</code> §2 &amp; §4); Gemini only formats prose guidance.
                </p>
              </details>
            </div>

            {/* Key Metric Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#0F766E]">
                    Optimal Outdoor Activity Window
                  </span>
                  <div className="text-2xl font-black text-[#13201D] mt-1">
                    {routinePlan.optimalOutdoorWindow.startHour}:00 – {routinePlan.optimalOutdoorWindow.endHour}:00
                  </div>
                </div>
                <p className="text-xs text-[#394A45] mt-2 leading-relaxed">
                  {routinePlan.optimalOutdoorWindow.rationale}
                </p>
              </div>

              <div className="sutra-card rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#4B5B56]">
                    Predicted PM2.5 Dose
                  </span>
                  <div className="text-2xl font-black text-sky-800 mt-1">
                    {routinePlan.totalExposureScore} µg·h
                  </div>
                </div>
                <p className="text-xs text-[#4B5B56] mt-2 leading-relaxed">
                  Avoiding morning inversion peaks cuts pulmonary particulate intake.
                </p>
              </div>

              <div className="sutra-card rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#4B5B56]">
                    Carbon Abatement
                  </span>
                  <div className="text-2xl font-black text-[#0F766E] mt-1">
                    {routinePlan.carbonOffsetKg} kg CO₂
                  </div>
                </div>
                <p className="text-xs text-[#4B5B56] mt-2 leading-relaxed">
                  Achieved by consolidating errands and shifting motorized trips.
                </p>
              </div>
            </div>

            <RoutineTimeline
              routinePlan={routinePlan}
              zoneName={selectedZone.zoneName}
            />

            {/* General Advice */}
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
