// ============================================================
// src/components/IAQ/IAQCenter.tsx
// Indoor Air Quality (IAQ), Room CADR Studio, and Low-Cost DIY Hack Center
// ============================================================

import { memo, useState, useMemo, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import {
  calculateRoomVolume,
  calculateRequiredCADR,
  estimatePurificationTime,
} from '@/lib/aqiCompute';
import { WindowSchedule } from './WindowSchedule';
import { DIYHackGrid } from './DIYHackGrid';

export const IAQCenter = memo(function IAQCenter() {
  const { rooms, updateRoom, selectedZone } = useAppContext();
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0].roomId);

  const activeRoom = useMemo(() => {
    return rooms.find((r) => r.roomId === selectedRoomId) || rooms[0];
  }, [rooms, selectedRoomId]);

  const roomVolumeM3 = useMemo(() => {
    return calculateRoomVolume(activeRoom.areaSqMeters, activeRoom.ceilingHeightMeters);
  }, [activeRoom.areaSqMeters, activeRoom.ceilingHeightMeters]);

  const requiredCadrM3H = useMemo(() => {
    return calculateRequiredCADR(roomVolumeM3, 4);
  }, [roomVolumeM3]);

  const effectiveAch = useMemo(() => {
    if (activeRoom.purifierCadrM3H <= 0) return 0.3;
    return Math.round((activeRoom.purifierCadrM3H / roomVolumeM3) * 10) / 10;
  }, [activeRoom.purifierCadrM3H, roomVolumeM3]);

  const purificationTimeMins = useMemo(() => {
    if (activeRoom.purifierCadrM3H <= 0) return 999;
    return estimatePurificationTime(roomVolumeM3, activeRoom.purifierCadrM3H, 0.8);
  }, [roomVolumeM3, activeRoom.purifierCadrM3H]);

  const cadrDeficit = useMemo(() => {
    return Math.max(0, requiredCadrM3H - activeRoom.purifierCadrM3H);
  }, [requiredCadrM3H, activeRoom.purifierCadrM3H]);

  const achProgressPct = Math.min(100, Math.round((effectiveAch / 4) * 100));

  const handleAreaChange = useCallback(
    (area: number) => {
      updateRoom(activeRoom.roomId, { areaSqMeters: Math.max(4, area) });
    },
    [activeRoom.roomId, updateRoom]
  );

  const handleCadrChange = useCallback(
    (cadr: number) => {
      updateRoom(activeRoom.roomId, {
        purifierCadrM3H: Math.max(0, cadr),
        hasAirPurifier: cadr > 0,
      });
    },
    [activeRoom.roomId, updateRoom]
  );

  return (
    <section aria-label="Indoor Air Quality and Low-Cost Hack Center" className="flex flex-col gap-6 fade-in">
      {/* Room CADR Studio */}
      <div className="sutra-card rounded-3xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
            ASHRAE 4 ACH Clean-Room Sizing
          </span>
          <h2 className="text-xl font-black text-[#13201D] mt-0.5 flex items-center gap-2">
            <span aria-hidden="true">💨</span> Room CADR &amp; Indoor Air Quality (IAQ) Calculator
          </h2>
          <p className="text-xs text-[#4B5B56] mt-1">
            Calculate Clean Air Delivery Rate (CADR) requirements, air changes per hour (ACH), and particle clearance duration.
          </p>
        </div>

        {/* Room Preset Tabs */}
        <div className="flex flex-wrap gap-2">
          {rooms.map((room) => {
            const isSelected = room.roomId === selectedRoomId;
            return (
              <button
                key={room.roomId}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedRoomId(room.roomId)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#0F766E] ${
                  isSelected
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'bg-[#EFECE5] text-[#13201D] hover:bg-[#E2DDD3] border border-[#DCD6CA]'
                }`}
              >
                {room.roomName}
              </button>
            );
          })}
        </div>

        {/* Controls + Readout Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 bg-[#F6F4EF] border border-[#DCD6CA] rounded-2xl p-4 flex flex-col gap-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-[#13201D]">
                <label htmlFor="room-area-range">Floor Area:</label>
                <span className="text-[#0F766E] font-black">{activeRoom.areaSqMeters} m²</span>
              </div>
              <input
                id="room-area-range"
                type="range"
                min="6"
                max="80"
                step="1"
                value={activeRoom.areaSqMeters}
                onChange={(e) => handleAreaChange(parseFloat(e.target.value))}
                className="w-full mt-2 accent-[#0F766E] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-[#13201D]">
                <label htmlFor="room-cadr-range">Purifier Clean Air Delivery Rate (CADR):</label>
                <span className="text-[#0F766E] font-black">{activeRoom.purifierCadrM3H} m³/h</span>
              </div>
              <input
                id="room-cadr-range"
                type="range"
                min="0"
                max="600"
                step="20"
                value={activeRoom.purifierCadrM3H}
                onChange={(e) => handleCadrChange(parseFloat(e.target.value))}
                className="w-full mt-2 accent-[#0F766E] cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-[#DCD6CA]">
              <div className="flex justify-between text-[11px] font-bold text-[#4B5B56] mb-1">
                <span>4 ACH Clean-Room Progress</span>
                <span className="text-[#13201D]">{achProgressPct}%</span>
              </div>
              <div
                role="meter"
                aria-label="Room clean air changes progress toward 4 ACH"
                aria-valuenow={effectiveAch}
                aria-valuemin={0}
                aria-valuemax={4}
                className="w-full h-2.5 bg-white border border-[#DCD6CA] rounded-full overflow-hidden"
              >
                <div
                  className={`h-full transition-all duration-300 ${
                    effectiveAch >= 4 ? 'bg-[#0F766E]' : 'bg-amber-600'
                  }`}
                  style={{ width: `${achProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#F6F4EF] border border-[#DCD6CA] rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4B5B56]">
                Target CADR (4 ACH)
              </span>
              <div className="text-2xl font-black text-[#13201D] mt-2">
                {requiredCadrM3H} <span className="text-xs font-semibold text-[#4B5B56]">m³/h</span>
              </div>
              <p className="text-[11px] text-[#4B5B56] mt-2">
                Volume: {roomVolumeM3} m³ ({activeRoom.ceilingHeightMeters}m ceiling).
              </p>
            </div>

            <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                Effective Air Changes
              </span>
              <div className="text-2xl font-black text-[#0F766E] mt-2">
                {effectiveAch} <span className="text-xs font-semibold text-[#394A45]">ACH</span>
              </div>
              <p className="text-[11px] text-[#394A45] mt-2">
                {effectiveAch >= 4
                  ? '✅ Meets clean-room target.'
                  : '⚠️ Below 4 ACH target.'}
              </p>
            </div>

            <div className="bg-[#F6F4EF] border border-[#DCD6CA] rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4B5B56]">
                80% Clean Time
              </span>
              <div className="text-2xl font-black text-sky-800 mt-2">
                {purificationTimeMins > 120 ? 'No Purifier' : `${purificationTimeMins} mins`}
              </div>
              <p className="text-[11px] text-[#4B5B56] mt-2">
                Time to clear 80% of indoor PM2.5.
              </p>
            </div>
          </div>
        </div>

        {cadrDeficit > 0 && (
          <div className="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-600 rounded-2xl p-4 flex items-center gap-3 text-xs text-amber-950">
            <span className="text-lg" aria-hidden="true">🛠️</span>
            <div>
              <strong>CADR Deficit Detected:</strong> Your current setup is short by{' '}
              <strong>{cadrDeficit} m³/h</strong>. Pair a DIY Corsi-Rosenthal Box or wet-mopping &amp; draft sealing below to close the gap without an expensive purifier.
            </div>
          </div>
        )}
      </div>

      <WindowSchedule currentAqi={selectedZone.aqi} />
      <DIYHackGrid />
    </section>
  );
});
