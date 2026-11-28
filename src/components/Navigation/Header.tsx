// ============================================================
// src/components/Navigation/Header.tsx
// SmogSutra editorial header, live AQI pill, language/a11y controls, and segmented tabs
// ============================================================

import { memo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { TabId, Language, AccessibilityMode } from '@/types';
import { TRANSLATIONS } from '@/lib/constants';
import { getAQIColor } from '@/lib/aqiCompute';

function getLightModeAqiTextColor(aqi: number): string {
  if (aqi <= 50) return '#047857';
  if (aqi <= 100) return '#B45309';
  if (aqi <= 150) return '#C2410C';
  if (aqi <= 200) return '#B91C1C';
  if (aqi <= 300) return '#7E22CE';
  return '#881337';
}

export const Header = memo(function Header() {
  const {
    activeTab,
    setActiveTab,
    selectedZone,
    language,
    setLanguage,
    accessibilityMode,
    setAccessibilityMode,
  } = useAppContext();

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const aqiAccent = getAQIColor(selectedZone.aqi);
  const aqiInk = getLightModeAqiTextColor(selectedZone.aqi);

  const tabs = [
    { id: TabId.Dashboard, label: t.tabDashboard || 'Air Telemetry', icon: '📡' },
    { id: TabId.Routine, label: t.tabRoutine || 'Routine Optimizer', icon: '⏰' },
    { id: TabId.Transit, label: t.tabTransit || 'Low-Emission Transit', icon: '🚇' },
    { id: TabId.IAQ, label: t.tabIAQ || 'Indoor Air & Hacks', icon: '🌿' },
    { id: TabId.Community, label: t.tabCommunity || 'Community Action', icon: '🤝' },
  ];

  return (
    <header
      aria-label="SmogSutra application header"
      className="sticky top-0 z-40 bg-[#F6F4EF]/95 backdrop-blur-md border-b border-[#DCD6CA]"
    >
      <div className="max-w-7xl mx-auto px-4 pt-3 pb-2.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand Emblem & Live Sector Readout */}
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shadow-sm"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3c4.5 2.5 7 6.2 7 10.5A7 7 0 0 1 5 13.5C5 9.2 7.5 5.5 12 3Z" />
                <path d="M8 14c1.5-1.2 2.8-1.2 4 0s2.5 1.2 4 0" strokeLinecap="round" />
                <path d="M12 10v8" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-[#13201D] tracking-tight">
                  {t.appTitle || 'SmogSutra'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-900/10 text-[#0F766E] border border-[#0F766E]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] animate-pulse" aria-hidden="true" />
                  LIVE
                </span>
              </div>
              <p className="text-xs text-[#4B5B56] hidden sm:block">
                {t.appSubtitle || 'Household Air Quality & Winter Smog Resilience'}
              </p>
            </div>
          </div>

          {/* Selected Zone Readout + Language & A11y Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-white text-xs shadow-xs"
              style={{ borderColor: `${aqiAccent}66` }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: aqiAccent }} aria-hidden="true" />
              <span className="text-[#4B5B56] font-medium">{selectedZone.zoneName}:</span>
              <span className="font-black" style={{ color: aqiInk }}>
                AQI {selectedZone.aqi}
              </span>
            </div>

            <div className="flex items-center bg-white rounded-xl p-0.5 border border-[#DCD6CA]">
              <label htmlFor="language-select" className="sr-only">
                Select Language
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent text-xs text-[#13201D] font-semibold px-2 py-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E] cursor-pointer"
              >
                <option value={Language.English}>English (EN)</option>
                <option value={Language.Hindi}>हिन्दी (HI)</option>
                <option value={Language.Arabic}>العربية (AR)</option>
                <option value={Language.Spanish}>Español (ES)</option>
              </select>
            </div>

            <div className="flex items-center bg-white rounded-xl p-0.5 border border-[#DCD6CA]">
              <label htmlFor="a11y-select" className="sr-only">
                Accessibility Mode
              </label>
              <select
                id="a11y-select"
                value={accessibilityMode}
                onChange={(e) => setAccessibilityMode(e.target.value as AccessibilityMode)}
                className="bg-transparent text-xs text-[#13201D] font-medium px-2 py-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E] cursor-pointer"
              >
                <option value={AccessibilityMode.Standard}>Default Mode</option>
                <option value={AccessibilityMode.HighContrast}>High Contrast</option>
                <option value={AccessibilityMode.ReducedMotion}>Reduced Motion</option>
                <option value={AccessibilityMode.ScreenReader}>Screen Reader</option>
              </select>
            </div>
          </div>
        </div>

        {/* Segmented Pill Navigation Bar */}
        <nav aria-label="Main application tabs">
          <div
            role="tablist"
            aria-label="Main navigation panels"
            className="flex flex-wrap sm:flex-nowrap gap-1.5 bg-[#EAE5DB] p-1 rounded-2xl border border-[#DCD6CA]"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold rounded-xl transition-all whitespace-nowrap flex-1 sm:flex-initial focus:outline-none focus:ring-2 focus:ring-[#0F766E] ${
                    isActive
                      ? 'bg-[#0F766E] text-white shadow-sm'
                      : 'text-[#394A45] hover:text-[#13201D] hover:bg-white/70'
                  }`}
                >
                  <span aria-hidden="true">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
});
