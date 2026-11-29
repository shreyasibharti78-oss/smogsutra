// ============================================================
// src/App.tsx
// Thin AppShell Router and Layout Orchestrator for SmogSutra
// Per ACCESSIBILITY.md §2
// ============================================================

import { memo } from 'react';
import { AppContextProvider } from '@/context/AppContext';
import { useAppContext } from '@/context/useAppContext';
import { AccessibilityMode, TabId } from '@/types';
import { Header } from '@/components/Navigation/Header';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { AirTelemetryDashboard } from '@/components/Dashboard/AirTelemetryDashboard';
import { DailyRoutineOptimizer } from '@/components/Routine/DailyRoutineOptimizer';
import { TransitPlanner } from '@/components/Transit/TransitPlanner';
import { IAQCenter } from '@/components/IAQ/IAQCenter';
import { CommunityHub } from '@/components/Community/CommunityHub';

const AppShell = memo(function AppShell() {
  const { activeTab, alerts, dismissAlert, accessibilityMode } = useAppContext();

  const a11yClass = [
    accessibilityMode === AccessibilityMode.HighContrast ? 'bg-white text-black contrast-125' : '',
    accessibilityMode === AccessibilityMode.ReducedMotion ? 'reduced-motion' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`min-h-screen bg-[#F6F4EF] text-[#13201D] flex flex-col justify-between ${a11yClass}`}>
      {/* 1. Header with Brand, Telemetry Pill & Segmented Tab Navigation */}
      <Header />

      {/* 2. Inline Alert Strip (Non-occluding document flow) */}
      <AlertBanner alerts={alerts} onDismiss={dismissAlert} />

      {/* 3. Primary Semantic Landmark Viewport */}
      <main
        id="main-content"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={-1}
        className="max-w-7xl w-full mx-auto px-4 py-6 flex-1 focus:outline-none"
      >
        {activeTab === TabId.Dashboard && <AirTelemetryDashboard />}
        {activeTab === TabId.Routine && <DailyRoutineOptimizer />}
        {activeTab === TabId.Transit && <TransitPlanner />}
        {activeTab === TabId.IAQ && <IAQCenter />}
        {activeTab === TabId.Community && <CommunityHub />}
      </main>

      {/* 4. Editorial Footer Landmark */}
      <footer
        aria-label="Application footer"
        className="border-t border-[#DCD6CA] bg-[#EFECE5]/80 py-5 text-xs text-[#4B5B56]"
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-black text-[#13201D]">SmogSutra</span>
            <span aria-hidden="true">•</span>
            <span>WCAG 2.2 Level AA</span>
            <span aria-hidden="true">•</span>
            <span>EPA Breakpoint Standardized</span>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 font-medium">
            <span>Deterministic Engine + Gemini Flash</span>
            <span aria-hidden="true">•</span>
            <span>Zero-Trust Backend Gateway</span>
          </div>
        </div>
      </footer>
    </div>
  );
});

export default function App() {
  return (
    <AppContextProvider>
      <AppShell />
    </AppContextProvider>
  );
}
