import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Household } from "@/types/citizen";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!)
  : null;

/**
 * Converts a Citizen ID (e.g. GA-000001) or username into a privacy-friendly
 * internal auth identifier so users don't have to share a real email if they prefer not to.
 */
export function citizenIdentifierToAuthEmail(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (trimmed.includes("@")) return trimmed;
  const normalized = trimmed.replace(/[^a-z0-9-_]/g, "");
  return `${normalized}@citizen.gelecek-az.local`;
}

export async function saveHouseholdToSupabase(
  household: Household,
  userId: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: "Supabase konfiqurasiya olunmayıb" };

  const { error: hhError } = await supabase.from("households").upsert({
    id: household.id,
    owner_user_id: userId,
    family_name: household.familyName,
    city_id: household.cityId,
    current_city_id: household.currentCityId,
    neighborhood_number: household.neighborhoodNumber,
    house_number: household.houseNumber,
    monthly_income_azn: household.finances.monthlyHouseholdIncomeAZN,
    is_renting: household.finances.isRenting,
    monthly_rent_azn: household.finances.monthlyRentAZN,
    total_bank_debt_azn: household.finances.totalBankDebtAZN,
    monthly_debt_payment_azn: household.finances.monthlyDebtPaymentAZN,
    monthly_living_expenses_azn: household.finances.monthlyLivingExpensesAZN,
  });

  if (hhError) return { ok: false, error: hhError.message };

  const citizenRows = household.members.map((m) => ({
    id: m.id,
    household_id: household.id,
    owner_user_id: userId,
    citizen_number: m.citizenNumber,
    name: m.name,
    role: m.role,
    gender: m.gender,
    birth_year: m.birthYear,
    birth_month: m.birthMonth,
    skin_tone: m.skinTone,
    hair_color: m.hairColor,
  }));

  const { error: cError } = await supabase.from("citizens").upsert(citizenRows);
  if (cError) return { ok: false, error: cError.message };

  return { ok: true };
}

export async function loadHouseholdFromSupabase(
  userId: string
): Promise<Household | null> {
  if (!supabase) return null;

  const { data: hh, error: hhError } = await supabase
    .from("households")
    .select("*")
    .eq("owner_user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (hhError || !hh) return null;

  const { data: members, error: mError } = await supabase
    .from("citizens")
    .select("*")
    .eq("household_id", hh.id)
    .order("citizen_number", { ascending: true });

  if (mError || !members) return null;

  return {
    id: hh.id,
    ownerUserId: hh.owner_user_id,
    familyName: hh.family_name,
    cityId: hh.city_id,
    currentCityId: hh.current_city_id,
    neighborhoodNumber: hh.neighborhood_number,
    houseNumber: hh.house_number,
    createdAt: hh.created_at,
    members: members.map((m) => ({
      id: m.id,
      citizenNumber: m.citizen_number,
      name: m.name,
      role: m.role,
      gender: m.gender,
      birthYear: m.birth_year,
      birthMonth: m.birth_month,
      skinTone: m.skin_tone,
      hairColor: m.hair_color,
    })),
    finances: {
      monthlyHouseholdIncomeAZN: Number(hh.monthly_income_azn),
      isRenting: Boolean(hh.is_renting),
      monthlyRentAZN: Number(hh.monthly_rent_azn),
      totalBankDebtAZN: Number(hh.total_bank_debt_azn),
      monthlyDebtPaymentAZN: Number(hh.monthly_debt_payment_azn),
      monthlyLivingExpensesAZN: Number(hh.monthly_living_expenses_azn),
    },
  };
}
