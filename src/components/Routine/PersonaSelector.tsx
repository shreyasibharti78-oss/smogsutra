// ============================================================
// src/components/Routine/PersonaSelector.tsx
// Vulnerability persona selector fieldset for DailyRoutineOptimizer
// ============================================================

import { memo } from 'react';
import type { PersonaProfile } from '@/types';

interface PersonaSelectorProps {
  personas: PersonaProfile[];
  activePersonaId: string;
  onSelect: (persona: PersonaProfile) => void;
}

export const PersonaSelector = memo(function PersonaSelector({
  personas,
  activePersonaId,
  onSelect,
}: PersonaSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="text-xs font-bold text-[#13201D] mb-1">
        Target Family &amp; Commuter Persona:
      </legend>
      <div className="flex flex-col gap-2.5">
        {personas.map((p) => {
          const isSelected = p.id === activePersonaId;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(p)}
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
              <p className="text-xs text-[#4B5B56] mt-1 leading-relaxed">{p.description}</p>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
});
