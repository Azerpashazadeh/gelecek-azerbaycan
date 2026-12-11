"use client";

import React, { useEffect, useState } from "react";
import { Household } from "@/types/citizen";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { Dashboard } from "@/components/Dashboard";

const STORAGE_KEY = "gelecek_azerbaycan_household_v1";

export default function HomePage() {
  const [household, setHousehold] = useState<Household | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setHousehold(JSON.parse(saved) as Household);
      }
    } catch {
      // Ignore invalid storage
    } finally {
      setHydrated(true);
    }
  }, []);

  const handleSaveHousehold = (next: Household) => {
    setHousehold(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleReset = () => {
    setHousehold(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  if (!hydrated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#080F1E] text-slate-300 text-sm">
        Gələcək Azərbaycan yüklənir...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080F1E] text-slate-100">
      {household ? (
        <Dashboard
          household={household}
          onUpdateHousehold={handleSaveHousehold}
          onReset={handleReset}
        />
      ) : (
        <OnboardingWizard onComplete={handleSaveHousehold} />
      )}
    </main>
  );
}
