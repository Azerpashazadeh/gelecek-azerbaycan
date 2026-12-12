"use client";

import React from "react";
import { FamilyMember } from "@/types/citizen";
import { formatAZN, getCitizenCapitalSnapshot } from "@/lib/economy";
import { AgingAvatar } from "./AgingAvatar";

interface DigitalPassportProps {
  member: FamilyMember;
  familyName: string;
  cityName: string;
  neighborhoodNumber: number;
  houseNumber: number;
  yearsAhead: number;
}

const ROLE_LABELS: Record<FamilyMember["role"], string> = {
  self: "Ailə Başçısı",
  spouse: "Həyat Yoldaşı",
  child: "Övlad",
  parent: "Valideyn",
};

export function DigitalPassport({
  member,
  familyName,
  cityName,
  neighborhoodNumber,
  houseNumber,
  yearsAhead,
}: DigitalPassportProps) {
  const snapshot = getCitizenCapitalSnapshot(member, yearsAhead);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#0F1E36] via-[#132645] to-[#0B1528] p-5 shadow-xl text-slate-100">
      {/* Subtle tricolor top ribbon */}
      <div className="absolute inset-x-0 top-0 h-1.5 flex">
        <div className="flex-1 bg-[#00B5E2]" />
        <div className="flex-1 bg-[#EF3340]" />
        <div className="flex-1 bg-[#00AF66]" />
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-2 pt-1 pb-3 border-b border-white/10">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300/90">
            Gələcək Azərbaycan · Rəqəmsal Pasport
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Təsisçi Vətəndaş · {ROLE_LABELS[member.role]}
          </p>
        </div>
        <span className="rounded-md bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 font-mono text-xs font-semibold text-amber-300">
          {member.citizenNumber}
        </span>
      </div>

      {/* Main Content */}
      <div className="mt-4 flex items-center gap-4">
        <div className="shrink-0 rounded-xl bg-slate-900/70 border border-white/10 p-2 flex items-end justify-center w-[96px] h-[112px]">
          <AgingAvatar
            age={snapshot.age}
            gender={member.gender}
            skinTone={member.skinTone}
            hairColor={member.hairColor}
            size={80}
          />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5 text-sm">
          <div>
            <p className="text-[11px] text-slate-400">Ad / Ailə</p>
            <p className="font-semibold text-white truncate">
              {member.name} {familyName}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[11px] text-slate-400">Yaş / Mərhələ</p>
              <p className="font-medium text-sky-300">
                {snapshot.age} yaş · {snapshot.stage.label}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Doğum ili</p>
              <p className="font-mono text-slate-200">{member.birthYear}</p>
            </div>
          </div>

          <div>
            <p className="text-[11px] text-slate-400">Qeydiyyat Ünvanı</p>
            <p className="text-xs text-emerald-300 font-medium truncate">
              {cityName}, {neighborhoodNumber}. Məhəllə, Ev #{houseNumber}
            </p>
          </div>
        </div>
      </div>

      {/* Capital & Rights Footer */}
      <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">
            {snapshot.isChildAccount ? "Uşaq Gələcək Kapitalı:" : "Vətəndaş Kapitalı:"}
          </span>
          <span className="font-semibold text-amber-300 font-mono">
            {formatAZN(snapshot.capitalPrincipalAZN)}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">
            {snapshot.isChildAccount
              ? "Aylıq Sosial Dəstək (Temettü fonda yığılır):"
              : "Aylıq 3% Temettü & Dəstək:"}
          </span>
          <span className="font-semibold text-emerald-400">
            +{formatAZN(snapshot.monthlyDividendAZN + snapshot.monthlyAgeSupportAZN)} / ay
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {snapshot.stage.rights.map((right) => (
            <span
              key={right}
              className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] text-slate-300"
            >
              {right}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
