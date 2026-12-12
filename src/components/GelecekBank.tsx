"use client";

import React, { useState } from "react";
import { Household } from "@/types/citizen";
import {
  BASE_YEAR,
  formatAZN,
  getCitizenCapitalSnapshot,
  getCitizenTransactions,
} from "@/lib/economy";

interface GelecekBankProps {
  household: Household;
  yearsAhead: number;
}

export function GelecekBank({ household, yearsAhead }: GelecekBankProps) {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    household.members[0]?.id ?? ""
  );
  const [showFullCard, setShowFullCard] = useState(false);

  const member =
    household.members.find((m) => m.id === selectedMemberId) ??
    household.members[0];

  if (!member) return null;

  const targetYear = BASE_YEAR + yearsAhead;
  const snapshot = getCitizenCapitalSnapshot(member, yearsAhead);
  const transactions = getCitizenTransactions(snapshot, targetYear);

  return (
    <div className="space-y-6">
      {/* Citizen Account Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">
            Gələcək Bank · Milli Rifah Hesabları ({targetYear})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Norveç (3% qaydası) + Alaska (şəxsi kapital) + Sinqapur (18 yaş uşaq fondu) modeli.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {household.members.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMemberId(m.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                m.id === member.id
                  ? "bg-amber-400/20 border-amber-400 text-amber-200"
                  : "bg-slate-900/70 border-white/10 text-slate-300 hover:border-white/25"
              }`}
            >
              {m.name} ({m.citizenNumber})
            </button>
          ))}
        </div>
      </div>

      {/* Bank Card + 3 Sovereign Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Virtual Bank Card */}
        <div className="lg:col-span-5">
          <div
            onClick={() => setShowFullCard((v) => !v)}
            className="relative overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-br from-[#0F2442] via-[#133152] to-[#0B1C2C] p-6 shadow-2xl cursor-pointer select-none min-h-[224px] flex flex-col justify-between"
          >
            {/* Tricolor glowing corner accent */}
            <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#00B5E2]/20 blur-2xl" />
            <div className="absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-[#00AF66]/20 blur-2xl" />

            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-amber-300 font-semibold">
                  Gələcək Bank
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  {snapshot.isChildAccount
                    ? "Uşaq Gələcək Kapital Kartı"
                    : "Milli Rifah & Temettü Kartı"}
                </p>
              </div>
              <div className="h-8 w-11 rounded-md bg-gradient-to-br from-amber-300 to-amber-500/80 border border-amber-200/50 opacity-90" />
            </div>

            <div className="relative my-5">
              <p className="font-mono text-lg sm:text-xl tracking-widest text-white">
                {showFullCard
                  ? snapshot.cardNumberFull
                  : snapshot.cardNumberMasked}
              </p>
              <p className="font-mono text-[11px] text-sky-300/90 mt-1.5">
                IBAN: {snapshot.iban}
              </p>
            </div>

            <div className="relative flex items-end justify-between text-xs">
              <div>
                <p className="text-[10px] uppercase text-slate-400">Vətəndaş</p>
                <p className="font-semibold text-white uppercase tracking-wide">
                  {member.name} {household.familyName}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase text-slate-400">Bitmə</p>
                <p className="font-mono text-slate-200">{snapshot.cardExpiry}</p>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 text-center">
            Kart nömrəsini gizlətmək / göstərmək üçün kartın üzərinə kliklə
          </p>
        </div>

        {/* 3 Sub-Accounts */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Account 1: Sovereign Capital Principal */}
          <div className="sm:col-span-2 rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-[#0C242C] to-[#0D192E] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  {snapshot.isChildAccount
                    ? "Uşaq Gələcək Kapital Hesabı (18 yaşa qədər 100% artım)"
                    : "Vətəndaş Kapital Hesabı (Toxunulmaz Ana Sərmayə)"}
                </span>
                <p className="text-3xl font-bold text-white mt-1.5">
                  {formatAZN(snapshot.capitalPrincipalAZN)}
                </p>
              </div>
              <span className="rounded-lg bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                İllik ~6% Gəlir
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-2.5">
              {snapshot.isChildAccount
                ? `Bu vəsait ${member.name} adına qlobal və yerli fondlarda işləyir. 18 yaşına çatdıqda təhsil, ilk mənzil və ya biznes üçün əlçatan olur və aylıq temettü ödəməyə başlayır.`
                : `Ana sərmayəyə toxunulmur. İllik ${formatAZN(
                    snapshot.annualFundYieldAZN
                  )} gəlirin yarısı (3%) hər ay Cari Hesaba ödənilir, digər yarısı (${formatAZN(
                    snapshot.annualReinvestedAZN
                  )}/il) ana sərmayəni böyüdür.`}
            </p>
          </div>

          {/* Account 2: Monthly Checking / Dividend */}
          <div className="rounded-2xl border border-white/10 bg-[#0D172A] p-4">
            <p className="text-[11px] uppercase tracking-wider text-sky-300 font-semibold">
              Cari Hesab (Aylıq Temettü)
            </p>
            <p className="text-2xl font-bold text-white mt-1.5">
              +{formatAZN(snapshot.monthlyDividendAZN + snapshot.monthlyAgeSupportAZN)}
              <span className="text-xs font-normal text-slate-400"> / ay</span>
            </p>
            <p className="text-xs text-slate-400 mt-1.5">
              {snapshot.isChildAccount
                ? `Temettü kapitala əlavə olunur · Aylıq sosial dəstək: ${formatAZN(
                    snapshot.monthlyAgeSupportAZN
                  )}`
                : `3% Temettü: ${formatAZN(
                    snapshot.monthlyDividendAZN
                  )} · Yaş dəstəyi: ${formatAZN(snapshot.monthlyAgeSupportAZN)}`}
            </p>
          </div>

          {/* Account 3: 0% Housing & Credit Protection */}
          <div className="rounded-2xl border border-white/10 bg-[#0D172A] p-4">
            <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
              Kredit & Mənzil Statusu
            </p>
            <p className="text-2xl font-bold text-emerald-400 mt-1.5">
              0% Faiz
            </p>
            <p className="text-xs text-slate-400 mt-1.5">
              Kapital təminatı ilə faizsiz Sosial Mənzil hüququ · Bank borcu yükü yoxdur.
            </p>
          </div>
        </div>
      </div>

      {/* Live Statement / Transactions */}
      <div className="rounded-2xl border border-white/10 bg-[#0D172A] p-5">
        <h3 className="text-sm font-semibold text-white mb-3">
          Son Hesab Hərəkətləri ({member.name} · {targetYear})
        </h3>
        <div className="divide-y divide-white/5">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="py-3 flex items-center justify-between gap-4 text-sm"
            >
              <div>
                <p className="text-slate-100 font-medium">{tx.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {tx.dateLabel} · {tx.accountLabel}
                </p>
              </div>
              <span
                className={`font-mono font-semibold shrink-0 ${
                  tx.amountAZN > 0 ? "text-emerald-400" : "text-sky-300"
                }`}
              >
                {tx.amountAZN > 0 ? `+${formatAZN(tx.amountAZN)}` : "Aktiv"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
