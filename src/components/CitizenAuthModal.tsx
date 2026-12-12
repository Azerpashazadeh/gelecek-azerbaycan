"use client";

import React, { useState } from "react";
import {
  citizenIdentifierToAuthEmail,
  isSupabaseConfigured,
  supabase,
} from "@/lib/supabase";

interface CitizenAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (userId: string, identifier: string) => void;
}

export function CitizenAuthModal({
  isOpen,
  onClose,
  onAuthenticated,
}: CitizenAuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!isSupabaseConfigured || !supabase) {
      setError("Supabase bağlantısı konfiqurasiya olunmayıb.");
      return;
    }

    if (!identifier.trim() || password.length < 6) {
      setError("Vətəndaş kodu/e-poçt və ən azı 6 simvollu şifrə daxil edin.");
      return;
    }

    setLoading(true);
    try {
      const authEmail = citizenIdentifierToAuthEmail(identifier);

      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: authEmail,
          password,
        });
        if (signUpError) {
          setError(signUpError.message);
        } else if (data.user) {
          setMessage("Vətəndaş hesabı yaradıldı və sinxronizasiya olundu.");
          onAuthenticated(data.user.id, identifier.trim());
          onClose();
        }
      } else {
        const { data, error: signInError } =
          await supabase.auth.signInWithPassword({
            email: authEmail,
            password,
          });
        if (signInError) {
          setError(signInError.message);
        } else if (data.user) {
          onAuthenticated(data.user.id, identifier.trim());
          onClose();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0D172A] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-sky-300 font-semibold">
              Gələcək Azərbaycan · Vətəndaş Girişi
            </p>
            <h3 className="text-xl font-bold text-white mt-0.5">
              {mode === "signup"
                ? "Hesabını Buludda Saxla"
                : "Vətəndaş Hesabına Daxil Ol"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              mode === "signup"
                ? "bg-sky-500/20 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Yeni Qeydiyyat
          </button>
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              mode === "login"
                ? "bg-sky-500/20 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Daxil Ol
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">
              Vətəndaş Kodu (məs: GA-000001) və ya E-poçt
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="GA-000001 və ya ad@example.com"
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">
              Şifrə (ən azı 6 simvol)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              minLength={6}
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              required
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#00B5E2] to-[#00AF66] py-3 text-sm font-bold text-slate-950 hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Yüklənir..."
              : mode === "signup"
              ? "Vətəndaş Hesabı Yarat"
              : "Portala Daxil Ol"}
          </button>
        </form>
      </div>
    </div>
  );
}
