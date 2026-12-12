"use client";

import React, { useEffect, useState } from "react";
import { Household } from "@/types/citizen";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { Dashboard } from "@/components/Dashboard";
import { CitizenAuthModal } from "@/components/CitizenAuthModal";
import {
  loadHouseholdFromSupabase,
  saveHouseholdToSupabase,
  supabase,
} from "@/lib/supabase";

const STORAGE_KEY = "gelecek_azerbaycan_household_v1";

export default function HomePage() {
  const [household, setHousehold] = useState<Household | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [authLabel, setAuthLabel] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          setHousehold(JSON.parse(saved) as Household);
        }

        if (supabase) {
          const { data } = await supabase.auth.getSession();
          const user = data.session?.user;
          if (user) {
            setUserId(user.id);
            setAuthLabel(
              user.email?.replace("@citizen.gelecek-az.local", "").toUpperCase() ??
                "Vətəndaş"
            );
            const cloudHh = await loadHouseholdFromSupabase(user.id);
            if (cloudHh) {
              setHousehold(cloudHh);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudHh));
              setSyncStatus("Buludla sinxron");
            }
          }
        }
      } catch {
        // Fallback to local mode seamlessly
      } finally {
        setHydrated(true);
      }
    };
    init();
  }, []);

  const handleSaveHousehold = async (next: Household) => {
    setHousehold(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }

    if (userId) {
      const res = await saveHouseholdToSupabase(next, userId);
      setSyncStatus(res.ok ? "Buludda saxlandı" : "Yerli rejim");
    }
  };

  const handleAuthenticated = async (uid: string, identifier: string) => {
    setUserId(uid);
    setAuthLabel(identifier.toUpperCase());

    if (household) {
      const res = await saveHouseholdToSupabase(household, uid);
      setSyncStatus(res.ok ? "Buludda saxlandı" : "SQL şeması gözlənilir");
    } else {
      const cloudHh = await loadHouseholdFromSupabase(uid);
      if (cloudHh) {
        setHousehold(cloudHh);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudHh));
        setSyncStatus("Buluddan yükləndi");
      }
    }
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUserId(null);
    setAuthLabel(null);
    setSyncStatus(null);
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
          authLabel={authLabel}
          syncStatus={syncStatus}
          onOpenAuth={() => setAuthOpen(true)}
          onSignOut={handleSignOut}
          onUpdateHousehold={handleSaveHousehold}
          onReset={handleReset}
        />
      ) : (
        <div className="relative">
          <div className="max-w-4xl mx-auto px-4 pt-6 flex justify-end">
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-sky-300 hover:bg-white/10 transition cursor-pointer"
            >
              Artıq hesabın var? Vətəndaş Girişi →
            </button>
          </div>
          <OnboardingWizard onComplete={handleSaveHousehold} />
        </div>
      )}

      <CitizenAuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </main>
  );
}
