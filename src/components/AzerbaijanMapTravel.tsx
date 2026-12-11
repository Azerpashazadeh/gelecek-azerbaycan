"use client";

import React, { useState } from "react";
import {
  AZERBAIJAN_REGIONS,
  getRegionById,
  getTrainDurationMinutes,
} from "@/lib/regions";

interface AzerbaijanMapTravelProps {
  homeCityId: string;
  currentCityId: string;
  familySize: number;
  onArriveCity: (cityId: string) => void;
}

export function AzerbaijanMapTravel({
  homeCityId,
  currentCityId,
  familySize,
  onArriveCity,
}: AzerbaijanMapTravelProps) {
  const [selectedCityId, setSelectedCityId] = useState<string>(
    currentCityId === "baki" ? "gence" : "baki"
  );
  const [travelingTo, setTravelingTo] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const currentCity = getRegionById(currentCityId);
  const selectedCity = getRegionById(selectedCityId);
  const homeCity = getRegionById(homeCityId);
  const durationMin = getTrainDurationMinutes(currentCityId, selectedCityId);

  const handleStartTrain = () => {
    if (selectedCityId === currentCityId || travelingTo) return;
    setTravelingTo(selectedCityId);
    setProgress(0);

    let step = 0;
    const timer = setInterval(() => {
      step += 10;
      setProgress(step);
      if (step >= 100) {
        clearInterval(timer);
        onArriveCity(selectedCityId);
        setTravelingTo(null);
        setProgress(0);
      }
    }, 180);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Interactive Stylized Map */}
      <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#0D172A] p-5 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Gələcək Azərbaycan · Şəhərlər və Sürət Qatarı Şəbəkəsi
            </h3>
            <p className="text-xs text-slate-400">
              İstədiyin şəhərə kliklə və pulsuz/simvolik Sürət Qatarı ilə səyahət et.
            </p>
          </div>
          <span className="rounded-full bg-sky-500/15 border border-sky-400/30 px-3 py-1 text-xs font-medium text-sky-300">
            Hazırkı yerin: {currentCity.name}
          </span>
        </div>

        <div className="relative w-full aspect-[16/10] rounded-xl bg-gradient-to-br from-[#0A1324] via-[#0F1E38] to-[#082032] border border-white/10 overflow-hidden">
          {/* Stylized Caspian Sea & Country Silhouette */}
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
          >
            {/* Subtle Grid */}
            <defs>
              <pattern
                id="grid"
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke="rgba(148,163,184,0.06)"
                  strokeWidth="0.3"
                />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />

            {/* Stylized Azerbaijan mainland shape */}
            <path
              d="M 22 36 Q 38 14, 62 18 Q 76 26, 86 48 Q 78 62, 74 88 Q 58 84, 48 72 Q 34 74, 28 58 Z"
              fill="rgba(0, 181, 226, 0.10)"
              stroke="rgba(0, 181, 226, 0.35)"
              strokeWidth="0.7"
            />
            {/* Stylized Nakhchivan */}
            <path
              d="M 8 68 Q 16 64, 23 76 Q 18 84, 10 78 Z"
              fill="rgba(0, 181, 226, 0.10)"
              stroke="rgba(0, 181, 226, 0.35)"
              strokeWidth="0.7"
            />

            {/* High-speed rail network lines */}
            <g stroke="rgba(148,163,184,0.22)" strokeWidth="0.45" strokeDasharray="1.4 1.4">
              <line x1="78" y1="51" x2="73" y2="44" />
              <line x1="73" y1="44" x2="62" y2="22" />
              <line x1="78" y1="51" x2="68" y2="84" />
              <line x1="78" y1="51" x2="44" y2="44" />
              <line x1="44" y1="44" x2="33" y2="44" />
              <line x1="44" y1="44" x2="52" y2="31" />
              <line x1="52" y1="31" x2="43" y2="26" />
              <line x1="33" y1="44" x2="38" y2="66" />
              <line x1="38" y1="66" x2="16" y2="74" />
            </g>

            {/* Active selected route line */}
            {selectedCityId !== currentCityId && (
              <line
                x1={currentCity.x}
                y1={currentCity.y}
                x2={selectedCity.x}
                y2={selectedCity.y}
                stroke="#00AF66"
                strokeWidth="1.1"
                strokeDasharray="2 1"
              />
            )}
          </svg>

          {/* City Markers */}
          {AZERBAIJAN_REGIONS.map((region) => {
            const isCurrent = region.id === currentCityId;
            const isSelected = region.id === selectedCityId;
            const isHome = region.id === homeCityId;

            return (
              <button
                key={region.id}
                type="button"
                onClick={() => setSelectedCityId(region.id)}
                style={{ left: `${region.x}%`, top: `${region.y}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none"
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full border-2 transition-all ${
                    isCurrent
                      ? "bg-emerald-400 border-white scale-125 shadow-[0_0_14px_rgba(52,211,153,0.9)]"
                      : isSelected
                      ? "bg-amber-400 border-white scale-125"
                      : "bg-sky-400/80 border-slate-900 group-hover:scale-125"
                  }`}
                />
                <span
                  className={`mt-1 rounded px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                    isCurrent
                      ? "bg-emerald-500/90 text-slate-950"
                      : isSelected
                      ? "bg-amber-400 text-slate-950"
                      : "bg-slate-900/85 text-slate-200"
                  }`}
                >
                  {region.name}
                  {isHome ? " (Ev)" : ""}
                </span>
              </button>
            );
          })}
        </div>

        {/* Travel Progress Bar */}
        {travelingTo && (
          <div className="mt-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3">
            <div className="flex items-center justify-between text-xs text-emerald-300 mb-1.5">
              <span>
                Sürət Qatarı yoldadır: {currentCity.name} → {selectedCity.name}
              </span>
              <span className="font-mono">{progress}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Selected City Panel */}
      <div className="rounded-2xl border border-white/10 bg-[#0D172A] p-5 flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
              Seçilmiş Şəhər
            </p>
            <h4 className="text-2xl font-bold text-white mt-1">
              {selectedCity.name}
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              {selectedCity.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <p className="text-[11px] text-slate-400">Rəqəmsal Vətəndaş</p>
              <p className="text-lg font-bold text-sky-300 mt-0.5">
                {(
                  selectedCity.baseCitizens +
                  (selectedCity.id === homeCityId ? familySize : 0)
                ).toLocaleString("en-US")}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <p className="text-[11px] text-slate-400">Sürət Qatarı Vaxtı</p>
              <p className="text-lg font-bold text-emerald-300 mt-0.5">
                {durationMin === 0 ? "Buradasan" : `${durationMin} dəq`}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-900/70 border border-white/10 p-3.5 text-xs text-slate-300 space-y-1.5">
            <p className="font-semibold text-white">Şəhərdə nə var?</p>
            <p>{selectedCity.highlight}</p>
            <p className="text-slate-400 pt-1">
              Doğma evin: <span className="text-emerald-300">{homeCity.name}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartTrain}
          disabled={selectedCityId === currentCityId || Boolean(travelingTo)}
          className={`w-full rounded-xl py-3 px-4 text-sm font-semibold transition ${
            selectedCityId === currentCityId
              ? "bg-slate-800 text-slate-400 cursor-not-allowed"
              : "bg-gradient-to-r from-[#00B5E2] to-[#00AF66] text-slate-950 hover:opacity-95 cursor-pointer"
          }`}
        >
          {selectedCityId === currentCityId
            ? `Hazırda ${selectedCity.name} şəhərindəsən`
            : travelingTo
            ? "Sürət Qatarı hərəkətdədir..."
            : `Sürət Qatarı ilə ${selectedCity.name} şəhərinə get (Pulsuz)`}
        </button>
      </div>
    </div>
  );
}
