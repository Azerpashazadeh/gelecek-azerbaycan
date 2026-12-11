"use client";

import React, { useState } from "react";
import {
  FamilyMember,
  FamilyRole,
  Gender,
  Household,
  RealLifeFinances,
} from "@/types/citizen";
import { AZERBAIJAN_REGIONS } from "@/lib/regions";
import { BASE_YEAR, calculateAge, getLifeStage } from "@/lib/economy";
import { AgingAvatar } from "./AgingAvatar";

interface OnboardingWizardProps {
  onComplete: (household: Household) => void;
}

const SKIN_TONES = ["#F8D9C4", "#F1C2A0", "#DFAA84", "#C68B63"];
const HAIR_COLORS = ["#1E293B", "#3B2314", "#6B4226", "#92400E"];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Household & City
  const [familyName, setFamilyName] = useState("");
  const [cityId, setCityId] = useState("gence");

  // Step 2: Family Members
  const [members, setMembers] = useState<FamilyMember[]>([
    {
      id: "m-1",
      citizenNumber: "GA-000001",
      name: "Elvin",
      role: "self",
      gender: "male",
      birthYear: 1991,
      birthMonth: 5,
      skinTone: SKIN_TONES[1],
      hairColor: HAIR_COLORS[0],
    },
  ]);

  // New member draft
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<FamilyRole>("child");
  const [newGender, setNewGender] = useState<Gender>("female");
  const [newAge, setNewAge] = useState<number>(3);
  const [newSkin, setNewSkin] = useState(SKIN_TONES[0]);
  const [newHair, setNewHair] = useState(HAIR_COLORS[1]);

  // Step 3: Real-life finances
  const [finances, setFinances] = useState<RealLifeFinances>({
    monthlyHouseholdIncomeAZN: 1400,
    isRenting: true,
    monthlyRentAZN: 450,
    totalBankDebtAZN: 12000,
    monthlyDebtPaymentAZN: 380,
    monthlyLivingExpensesAZN: 750,
  });

  const handleLoadSampleFamily = () => {
    setFamilyName("Əliyevlər");
    setCityId("gence");
    setMembers([
      {
        id: "m-1",
        citizenNumber: "GA-000001",
        name: "Rəşad",
        role: "self",
        gender: "male",
        birthYear: BASE_YEAR - 35,
        birthMonth: 4,
        skinTone: SKIN_TONES[1],
        hairColor: HAIR_COLORS[0],
      },
      {
        id: "m-2",
        citizenNumber: "GA-000002",
        name: "Aysel",
        role: "spouse",
        gender: "female",
        birthYear: BASE_YEAR - 32,
        birthMonth: 8,
        skinTone: SKIN_TONES[0],
        hairColor: HAIR_COLORS[1],
      },
      {
        id: "m-3",
        citizenNumber: "GA-000003",
        name: "Murad",
        role: "child",
        gender: "male",
        birthYear: BASE_YEAR - 9,
        birthMonth: 3,
        skinTone: SKIN_TONES[1],
        hairColor: HAIR_COLORS[0],
      },
      {
        id: "m-4",
        citizenNumber: "GA-000004",
        name: "Zəhra",
        role: "child",
        gender: "female",
        birthYear: BASE_YEAR - 3,
        birthMonth: 6,
        skinTone: SKIN_TONES[0],
        hairColor: HAIR_COLORS[1],
      },
      {
        id: "m-5",
        citizenNumber: "GA-000005",
        name: "Səkinə",
        role: "parent",
        gender: "female",
        birthYear: BASE_YEAR - 63,
        birthMonth: 2,
        skinTone: SKIN_TONES[1],
        hairColor: HAIR_COLORS[0],
      },
    ]);
    setFinances({
      monthlyHouseholdIncomeAZN: 1650,
      isRenting: true,
      monthlyRentAZN: 450,
      totalBankDebtAZN: 14500,
      monthlyDebtPaymentAZN: 420,
      monthlyLivingExpensesAZN: 880,
    });
  };

  const handleAddMember = () => {
    if (!newName.trim()) return;
    const nextNum = String(members.length + 1).padStart(6, "0");
    const clampedAge = Math.max(0, Math.min(95, Number(newAge) || 0));
    const member: FamilyMember = {
      id: `m-${Date.now()}`,
      citizenNumber: `GA-${nextNum}`,
      name: newName.trim(),
      role: newRole,
      gender: newGender,
      birthYear: BASE_YEAR - clampedAge,
      birthMonth: 6,
      skinTone: newSkin,
      hairColor: newHair,
    };
    setMembers([...members, member]);
    setNewName("");
  };

  const handleRemoveMember = (id: string) => {
    if (members.length <= 1) return;
    const remaining = members
      .filter((m) => m.id !== id)
      .map((m, idx) => ({
        ...m,
        citizenNumber: `GA-${String(idx + 1).padStart(6, "0")}`,
      }));
    setMembers(remaining);
  };

  const handleFinish = () => {
    const household: Household = {
      id: `hh-${Date.now()}`,
      familyName: familyName.trim() || "Vətəndaş Ailəsi",
      cityId,
      currentCityId: cityId,
      neighborhoodNumber: 1,
      houseNumber: Math.floor(Math.random() * 80) + 12,
      createdAt: new Date().toISOString(),
      members,
      finances,
    };
    onComplete(household);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Hero Banner */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 border border-sky-400/25 px-3.5 py-1 text-xs font-medium text-sky-300 mb-4">
          <span>Gələcək Azərbaycan · Faza 1 Simulyatoru</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Rəqəmsal Vətəndaşlığını Al, Ailənin Gələcəyini Gör
        </h1>
        <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
          Təbii sərvətlərin ədalətli bölündüyü, kirayə və kredit yükünün olmadığı bir
          Azərbaycanda sənin və uşaqlarının həyatı 1, 5 və 10 il sonra necə olardı?
          Həqiqi kimlik (FİN) tələb olunmur — təxəllüslə başla.
        </p>

        <button
          type="button"
          onClick={handleLoadSampleFamily}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-400/15 border border-amber-400/30 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/25 transition cursor-pointer"
        >
          Hazır 5 nəfərlik nümunə ailəni yüklə (Sürətli test)
        </button>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        {[
          { num: 1, label: "1. Şəhər və Ailə" },
          { num: 2, label: "2. Ailə Üzvləri & Pasport" },
          { num: 3, label: "3. Real Həyat Tablosu" },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num as 1 | 2 | 3)}
            className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              step === s.num
                ? "bg-sky-500/20 border-sky-400 text-white"
                : step > s.num
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                : "bg-slate-900/60 border-white/10 text-slate-400"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Card Body */}
      <div className="rounded-2xl border border-white/10 bg-[#0D172A] p-6 sm:p-8 shadow-2xl">
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Ailə / Təxəllüs Adı (Məs: Əliyevlər, Məmmədovlar və ya təxəllüs)
              </label>
              <input
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="Məs: Qəhrəmanovlar"
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Hansı Şəhərdə Yaşayırsan (və ya Qeydiyyata Düşmək İstəyirsən)?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {AZERBAIJAN_REGIONS.map((region) => (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setCityId(region.id)}
                    className={`rounded-xl p-3 text-left border transition cursor-pointer ${
                      cityId === region.id
                        ? "bg-sky-500/20 border-sky-400 text-white"
                        : "bg-slate-900/70 border-white/10 text-slate-300 hover:border-white/25"
                    }`}
                  >
                    <p className="font-semibold text-sm">{region.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                      {region.subtitle}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl bg-gradient-to-r from-[#00B5E2] to-[#00AF66] px-6 py-3 text-sm font-semibold text-slate-950 hover:opacity-95 cursor-pointer"
              >
                Növbəti: Ailə Üzvlərini Əlavə Et →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Ailə Üzvləri ({members.length} nəfər)
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Hər bir üzv üçün ayrı rəqəmsal pasport hazırlanacaq. Zaman keçdikcə
                uşaqlar böyüyəcək və hər kəs real yaşına uyğun görünəcək.
              </p>
            </div>

            {/* Existing members */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {members.map((m) => {
                const age = calculateAge(m.birthYear, m.birthMonth, 0);
                const stage = getLifeStage(age);
                return (
                  <div
                    key={m.id}
                    className="rounded-xl bg-slate-900/80 border border-white/10 p-3 flex items-center gap-3 relative"
                  >
                    <AgingAvatar
                      age={age}
                      gender={m.gender}
                      skinTone={m.skinTone}
                      hairColor={m.hairColor}
                      size={58}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-white text-sm truncate">
                        {m.name}
                      </p>
                      <p className="text-xs text-sky-300">
                        {age} yaş · {stage.label}
                      </p>
                      <p className="text-[10px] font-mono text-amber-300/80 mt-0.5">
                        {m.citizenNumber}
                      </p>
                    </div>
                    {members.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(m.id)}
                        className="text-xs text-rose-400 hover:text-rose-300 px-1.5 py-1 cursor-pointer"
                        title="Sil"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add new member form */}
            <div className="rounded-xl bg-slate-900/60 border border-white/10 p-4 space-y-4">
              <p className="text-sm font-semibold text-white">
                + Yeni Ailə Üzvü Əlavə Et (Həyat yoldaşı, uşaq, valideyn)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                <div className="flex justify-center rounded-xl bg-slate-950/60 border border-white/10 p-3">
                  <AgingAvatar
                    age={Math.max(0, Number(newAge) || 0)}
                    gender={newGender}
                    skinTone={newSkin}
                    hairColor={newHair}
                    size={82}
                  />
                </div>

                <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ad (məs: Zəhra, Murad)"
                    className="rounded-lg bg-slate-950 border border-white/15 px-3 py-2 text-sm text-white placeholder:text-slate-500"
                  />

                  <div className="flex gap-2">
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value as FamilyRole)}
                      className="flex-1 rounded-lg bg-slate-950 border border-white/15 px-3 py-2 text-sm text-white"
                    >
                      <option value="child">Övlad</option>
                      <option value="spouse">Həyat yoldaşı</option>
                      <option value="parent">Valideyn</option>
                      <option value="self">Özüm</option>
                    </select>

                    <select
                      value={newGender}
                      onChange={(e) => setNewGender(e.target.value as Gender)}
                      className="rounded-lg bg-slate-950 border border-white/15 px-3 py-2 text-sm text-white"
                    >
                      <option value="female">Qadın</option>
                      <option value="male">Kişi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Hazırkı Yaşı: <strong className="text-white">{newAge}</strong>
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={95}
                      value={newAge}
                      onChange={(e) => setNewAge(Number(e.target.value))}
                      className="w-full rounded-lg bg-slate-950 border border-white/15 px-3 py-2 text-sm text-white"
                    />
                  </div>

                  <div className="flex items-end gap-4">
                    <div>
                      <p className="text-[11px] text-slate-400 mb-1">Dəri</p>
                      <div className="flex gap-1.5">
                        {SKIN_TONES.map((tone) => (
                          <button
                            key={tone}
                            type="button"
                            onClick={() => setNewSkin(tone)}
                            style={{ backgroundColor: tone }}
                            className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                              newSkin === tone ? "border-sky-400 scale-110" : "border-transparent"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 mb-1">Saç</p>
                      <div className="flex gap-1.5">
                        {HAIR_COLORS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setNewHair(c)}
                            style={{ backgroundColor: c }}
                            className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                              newHair === c ? "border-sky-400 scale-110" : "border-white/20"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAddMember}
                  disabled={!newName.trim()}
                  className="rounded-lg bg-sky-500/20 border border-sky-400/40 px-4 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/30 disabled:opacity-40 cursor-pointer"
                >
                  + Ailəyə Əlavə Et
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-white/15 px-5 py-2.5 text-sm text-slate-300 hover:bg-white/5 cursor-pointer"
              >
                ← Geri
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-xl bg-gradient-to-r from-[#00B5E2] to-[#00AF66] px-6 py-3 text-sm font-semibold text-slate-950 hover:opacity-95 cursor-pointer"
              >
                Növbəti: Real Həyat Tablosu →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Bugünkü Real Həyat Tablon (Təxmini Rəqəmlərlə)
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Bu məlumatlar yalnız sənin müqayisə ekranını hesablamaq üçündür.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">
                  Ailənin Aylıq Ümumi Gəliri (AZN)
                </label>
                <input
                  type="number"
                  min={0}
                  value={finances.monthlyHouseholdIncomeAZN}
                  onChange={(e) =>
                    setFinances({
                      ...finances,
                      monthlyHouseholdIncomeAZN: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-4 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">
                  Aylıq Əsas Yaşayış Xərci (Ərzaq, kommunal, uşaqlar — AZN)
                </label>
                <input
                  type="number"
                  min={0}
                  value={finances.monthlyLivingExpensesAZN}
                  onChange={(e) =>
                    setFinances({
                      ...finances,
                      monthlyLivingExpensesAZN: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-4 py-2.5 text-white"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-3 rounded-xl bg-slate-900/70 border border-white/10 p-3.5">
                <input
                  id="isRenting"
                  type="checkbox"
                  checked={finances.isRenting}
                  onChange={(e) =>
                    setFinances({ ...finances, isRenting: e.target.checked })
                  }
                  className="h-4 w-4 accent-sky-400"
                />
                <label htmlFor="isRenting" className="text-sm text-slate-200">
                  Hazırda kirayədə yaşayırıq
                </label>
              </div>

              {finances.isRenting && (
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">
                    Aylıq Kirayə Haqqı (AZN)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={finances.monthlyRentAZN}
                    onChange={(e) =>
                      setFinances({
                        ...finances,
                        monthlyRentAZN: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-4 py-2.5 text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">
                  Ümumi Bank Krediti / Borc Məbləği (AZN)
                </label>
                <input
                  type="number"
                  min={0}
                  value={finances.totalBankDebtAZN}
                  onChange={(e) =>
                    setFinances({
                      ...finances,
                      totalBankDebtAZN: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-4 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">
                  Aylıq Kredit Ödənişi (AZN)
                </label>
                <input
                  type="number"
                  min={0}
                  value={finances.monthlyDebtPaymentAZN}
                  onChange={(e) =>
                    setFinances({
                      ...finances,
                      monthlyDebtPaymentAZN: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-4 py-2.5 text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl border border-white/15 px-5 py-2.5 text-sm text-slate-300 hover:bg-white/5 cursor-pointer"
              >
                ← Geri
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="rounded-xl bg-gradient-to-r from-[#00B5E2] via-[#00AF66] to-emerald-400 px-7 py-3 text-sm font-bold text-slate-950 hover:opacity-95 shadow-lg cursor-pointer"
              >
                Gələcək Azərbaycana Daxil Ol ✓
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
