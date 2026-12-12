"use client";

import React, { useState } from "react";
import { Household } from "@/types/citizen";
import { getRegionById } from "@/lib/regions";
import {
  BASE_YEAR,
  calculateEconomicComparison,
  formatAZN,
  getCitizenCapitalSnapshot,
} from "@/lib/economy";
import { FamilyScene3D } from "./FamilyScene3D";
import { GelecekBank } from "./GelecekBank";
import { DigitalPassport } from "./DigitalPassport";
import { AzerbaijanMapTravel } from "./AzerbaijanMapTravel";

interface DashboardProps {
  household: Household;
  authLabel: string | null;
  syncStatus: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onUpdateHousehold: (next: Household) => void;
  onReset: () => void;
}

type ActiveTab = "home" | "bank" | "passports" | "map";

export function Dashboard({
  household,
  authLabel,
  syncStatus,
  onOpenAuth,
  onSignOut,
  onUpdateHousehold,
  onReset,
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [yearsAhead, setYearsAhead] = useState<number>(0);

  const homeCity = getRegionById(household.cityId);
  const currentCity = getRegionById(household.currentCityId);
  const comparison = calculateEconomicComparison(household, yearsAhead);

  const handleArriveCity = (cityId: string) => {
    onUpdateHousehold({
      ...household,
      currentCityId: cityId,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Top Civic Header */}
      <header className="rounded-2xl border border-white/10 bg-[#0D172A]/95 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#00B5E2] via-[#EF3340] to-[#00AF66] p-[2px] shrink-0">
            <div className="h-full w-full rounded-[10px] bg-[#0B1220] flex items-center justify-center font-bold text-sm text-white">
              GA
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold text-white">
                Gələcək Azərbaycan
              </h1>
              <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                {household.familyName}
              </span>
              {syncStatus && (
                <span className="rounded-full bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 text-[10px] text-sky-300">
                  {syncStatus}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Ünvan:{" "}
              <span className="text-slate-200">
                {homeCity.name}, {household.neighborhoodNumber}. Məhəllə, Ev #
                {household.houseNumber}
              </span>
              {" · "}
              Hazırkı mövqe:{" "}
              <span className="text-sky-300 font-medium">{currentCity.name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { id: "home", label: "Mənim Evim" },
              { id: "bank", label: "Gələcək Bank" },
              { id: "passports", label: `Pasportlar (${household.members.length})` },
              { id: "map", label: "Xəritə & Qatar" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                activeTab === tab.id
                  ? "bg-sky-500/20 border border-sky-400 text-white"
                  : "bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}

          {authLabel ? (
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-xl px-3 py-2 text-xs text-emerald-300 border border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition cursor-pointer"
              title="Çıxış et"
            >
              {authLabel} · Çıxış
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl px-3 py-2 text-xs font-semibold text-amber-300 border border-amber-400/35 bg-amber-400/10 hover:bg-amber-400/20 transition cursor-pointer"
            >
              Vətəndaş Girişi
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="rounded-xl px-3 py-2 text-xs text-slate-400 border border-white/10 hover:text-rose-300 hover:border-rose-400/30 transition cursor-pointer"
          >
            Yenidən Qur
          </button>
        </div>
      </header>

      {/* Time Travel Control Bar */}
      {activeTab !== "map" && (
        <section className="rounded-2xl border border-sky-400/25 bg-gradient-to-r from-[#0F1E36] to-[#11273A] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
                Zaman Simulyatoru · 3D Yaşlanan Ailə və Kapital Fondu Artımı
              </p>
              <h2 className="text-xl font-bold text-white mt-0.5">
                İl: {BASE_YEAR + yearsAhead}{" "}
                <span className="text-sm font-normal text-slate-300">
                  ({yearsAhead === 0 ? "Bu gün" : `+${yearsAhead} il sonra`})
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[0, 2, 5, 10, 15].map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYearsAhead(y)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    yearsAhead === y
                      ? "bg-sky-400 text-slate-950"
                      : "bg-slate-900/70 text-slate-300 border border-white/10 hover:border-sky-400/40"
                  }`}
                >
                  {y === 0 ? "Bu gün" : `+${y} il`}
                </button>
              ))}
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={15}
            step={1}
            value={yearsAhead}
            onChange={(e) => setYearsAhead(Number(e.target.value))}
            className="w-full accent-sky-400 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
            <span>{BASE_YEAR} (Bu gün)</span>
            <span>{BASE_YEAR + 5} (+5 il)</span>
            <span>{BASE_YEAR + 10} (+10 il)</span>
            <span>{BASE_YEAR + 15} (+15 il)</span>
          </div>
        </section>
      )}

      {/* TAB 1: HOME, 3D FAMILY & SOVEREIGN ECONOMY MIRROR */}
      {activeTab === "home" && (
        <div className="space-y-6">
          {/* Interactive 3D Aging Family Stage */}
          <section className="rounded-2xl border border-white/10 bg-[#0D172A] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  3D Yaşayan Ailə Səhnəsi ({BASE_YEAR + yearsAhead})
                </h3>
                <p className="text-xs text-slate-400">
                  Zaman çubuğunu sürüşdürdükcə 3D karakterlər böyüyür, yaşlanır və
                  adlarına çalışan Vətəndaş Kapitalı mürəkkəb gəlirlə artır.
                </p>
              </div>
              <div className="rounded-xl bg-amber-400/10 border border-amber-400/30 px-3.5 py-2 text-right">
                <p className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                  Ailənin Ümumi Kapital Fondu
                </p>
                <p className="text-base font-bold text-white font-mono">
                  {formatAZN(comparison.totalHouseholdCapitalAZN)}
                </p>
              </div>
            </div>

            <FamilyScene3D members={household.members} yearsAhead={yearsAhead} />

            {/* Individual Citizen Quick Cards under 3D Stage */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {household.members.map((member) => {
                const snap = getCitizenCapitalSnapshot(member, yearsAhead);
                return (
                  <div
                    key={member.id}
                    className="rounded-xl bg-slate-900/75 border border-white/10 p-3 text-center space-y-1"
                  >
                    <p className="font-semibold text-white text-sm truncate">
                      {member.name}
                    </p>
                    <p className="text-xs text-sky-300 font-medium">
                      {snap.age} yaş · {snap.stage.label}
                    </p>
                    <p className="text-[11px] text-amber-300 font-mono">
                      Kapital: {formatAZN(snap.capitalPrincipalAZN)}
                    </p>
                    <p className="text-[11px] text-emerald-400 font-mono">
                      {snap.isChildAccount
                        ? `18 yaş fondu (+6%/il)`
                        : `+${formatAZN(
                            snap.monthlyDividendAZN + snap.monthlyAgeSupportAZN
                          )}/ay`}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Economic Comparison Mirror */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Real Life */}
            <div className="rounded-2xl border border-rose-500/25 bg-gradient-to-b from-[#1A1320] to-[#0D1422] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-rose-400">
                    Mövcud Reallıq
                  </span>
                  <h3 className="text-xl font-bold text-white mt-0.5">
                    Gerçək Həyat Tablosu
                  </h3>
                </div>
                <span className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 text-xs font-semibold text-rose-300">
                  {comparison.realLife.ownsHome ? "Ev sahibi" : "Kirayədə"}
                </span>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Aylıq ailə gəliri</span>
                  <span className="text-white font-medium">
                    {formatAZN(comparison.realLife.monthlyIncome)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Aylıq kirayə yükü</span>
                  <span className="text-rose-300 font-medium">
                    -{formatAZN(comparison.realLife.monthlyRent)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Aylıq bank krediti</span>
                  <span className="text-rose-300 font-medium">
                    -{formatAZN(comparison.realLife.monthlyDebt)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Əsas yaşayış xərcləri</span>
                  <span className="text-slate-300">
                    -{formatAZN(comparison.realLife.monthlyExpenses)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-base font-bold">
                  <span className="text-slate-200">Ay sonu qalıq</span>
                  <span
                    className={
                      comparison.realLife.monthlyNet < 0
                        ? "text-rose-400"
                        : "text-amber-300"
                    }
                  >
                    {formatAZN(comparison.realLife.monthlyNet)}
                  </span>
                </div>
              </div>

              {yearsAhead > 0 && (
                <div className="rounded-xl bg-rose-950/35 border border-rose-500/20 p-3.5 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      {yearsAhead} ildə kirayəyə gedən pul:
                    </span>
                    <span className="font-semibold text-rose-300">
                      {formatAZN(comparison.realLife.cumulativeRentPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      Bank kreditinə ödənilən:
                    </span>
                    <span className="font-semibold text-rose-300">
                      {formatAZN(comparison.realLife.cumulativeDebtPaid)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Gələcək Azərbaycan (Norway + Alaska + Singapore) */}
            <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-[#0D2329] to-[#0D172A] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-emerald-400">
                    Norveç · Alaska · Sinqapur Modeli
                  </span>
                  <h3 className="text-xl font-bold text-white mt-0.5">
                    Gələcək Azərbaycan
                  </h3>
                </div>
                <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                  Öz Evi · Kapital Fondu
                </span>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Ailənin əmək gəliri</span>
                  <span className="text-white font-medium">
                    {formatAZN(comparison.futureAz.monthlyEarnedIncome)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">
                    Vətəndaş Kapitalı 3% Aylıq Temettüsü
                  </span>
                  <span className="text-emerald-300 font-semibold">
                    +{formatAZN(comparison.futureAz.monthlyCapitalDividend)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">
                    Uşaq / Təhsil / Təqaüd dəstəyi
                  </span>
                  <span className="text-emerald-300 font-semibold">
                    +{formatAZN(comparison.futureAz.monthlyAgeRightsSupport)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">
                    Kirayə & Bank Krediti yükü
                  </span>
                  <span className="text-emerald-400 font-semibold">0 ₼</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">
                    Yaşayış xərci (pulsuz təhsil/səhiyyə ilə)
                  </span>
                  <span className="text-slate-300">
                    -{formatAZN(comparison.futureAz.monthlyLivingExpenses)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-base font-bold">
                  <span className="text-slate-200">Aylıq xalis yığım</span>
                  <span className="text-emerald-400">
                    +{formatAZN(comparison.futureAz.monthlyNetSavings)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/25 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-300">
                    Ailənin Toxunulmaz Kapital Fondu ({BASE_YEAR + yearsAhead}):
                  </span>
                  <span className="font-bold text-amber-300">
                    {formatAZN(comparison.totalHouseholdCapitalAZN)}
                  </span>
                </div>
                {comparison.totalChildFutureCapitalAZN > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      Uşaqların 18 Yaş Gələcək Hesabı (6% artım):
                    </span>
                    <span className="font-bold text-sky-300">
                      {formatAZN(comparison.totalChildFutureCapitalAZN)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: GƏLƏCƏK BANK */}
      {activeTab === "bank" && (
        <GelecekBank household={household} yearsAhead={yearsAhead} />
      )}

      {/* TAB 3: DIGITAL PASSPORTS */}
      {activeTab === "passports" && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              Ailənin Rəqəmsal Pasportları ({BASE_YEAR + yearsAhead})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Hər bir üzvün pasportu onun cari yaşına, kapital hesabına və hüquqlarına
              uyğun canlı yenilənir.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {household.members.map((member) => (
              <DigitalPassport
                key={member.id}
                member={member}
                familyName={household.familyName}
                cityName={homeCity.name}
                neighborhoodNumber={household.neighborhoodNumber}
                houseNumber={household.houseNumber}
                yearsAhead={yearsAhead}
              />
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: MAP & HIGH-SPEED TRAIN */}
      {activeTab === "map" && (
        <AzerbaijanMapTravel
          homeCityId={household.cityId}
          currentCityId={household.currentCityId}
          familySize={household.members.length}
          onArriveCity={handleArriveCity}
        />
      )}
    </div>
  );
}
