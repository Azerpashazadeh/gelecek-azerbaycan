export type Gender = "male" | "female";

export type FamilyRole =
  | "self"
  | "spouse"
  | "child"
  | "parent";

export type LifeStageKey =
  | "baby"
  | "toddler"
  | "school"
  | "teen"
  | "young_adult"
  | "adult"
  | "senior";

export interface LifeStageInfo {
  key: LifeStageKey;
  label: string;
  rights: string[];
  monthlyAllowanceAZN: number;
}

export interface FamilyMember {
  id: string;
  citizenNumber: string; // e.g. GA-000001
  name: string;
  role: FamilyRole;
  gender: Gender;
  birthYear: number;
  birthMonth: number; // 1-12
  skinTone: string;
  hairColor: string;
}

export interface RealLifeFinances {
  monthlyHouseholdIncomeAZN: number;
  isRenting: boolean;
  monthlyRentAZN: number;
  totalBankDebtAZN: number;
  monthlyDebtPaymentAZN: number;
  monthlyLivingExpensesAZN: number;
}

export interface Household {
  id: string;
  familyName: string;
  cityId: string;
  currentCityId: string; // Changes when traveling via Sürət Qatarı
  neighborhoodNumber: number;
  houseNumber: number;
  createdAt: string;
  members: FamilyMember[];
  finances: RealLifeFinances;
}

export interface Region {
  id: string;
  name: string;
  subtitle: string;
  x: number; // 0-100 map percentage X
  y: number; // 0-100 map percentage Y
  baseCitizens: number; // Initial demo population count for regional barometer
  avgRentAZN: number;
  highlight: string;
}

export interface EconomicProjection {
  yearsAhead: number;
  targetYear: number;
  realLife: {
    monthlyIncome: number;
    monthlyExpenses: number;
    monthlyRent: number;
    monthlyDebt: number;
    monthlyNet: number;
    cumulativeRentPaid: number;
    cumulativeDebtPaid: number;
    remainingDebt: number;
    ownsHome: boolean;
  };
  futureAz: {
    monthlyEarnedIncome: number;
    monthlyEnergyDividend: number;
    monthlyAgeRightsSupport: number;
    monthlyTotalIncome: number;
    monthlyLivingExpenses: number;
    monthlyRent: number;
    monthlyDebt: number;
    monthlyNetSavings: number;
    cumulativeSavings: number;
    ownsHome: boolean;
    homeEquityAZN: number;
  };
  monthlyDifferenceAZN: number;
  cumulativeAdvantageAZN: number;
}
