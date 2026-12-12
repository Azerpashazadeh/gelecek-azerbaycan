export type Gender = "male" | "female";

export type FamilyRole = "self" | "spouse" | "child" | "parent";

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
  ownerUserId?: string;
  familyName: string;
  cityId: string;
  currentCityId: string;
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
  x: number;
  y: number;
  baseCitizens: number;
  avgRentAZN: number;
  highlight: string;
}

export interface CitizenCapitalSnapshot {
  memberId: string;
  age: number;
  stage: LifeStageInfo;
  isChildAccount: boolean; // true if age < 18 (100% compounding youth fund)
  capitalPrincipalAZN: number; // Personal Sovereign Capital Principal (Norway/Alaska)
  annualFundYieldAZN: number; // 6% total annual return
  monthlyDividendAZN: number; // 3% rule payout for 18+ (0 for <18, compounded instead)
  annualReinvestedAZN: number; // 3% reinvested for 18+, 6% + annual grant for <18
  monthlyAgeSupportAZN: number; // Pension / education / early-childhood support
  iban: string;
  cardNumberMasked: string;
  cardNumberFull: string;
  cardExpiry: string;
}

export interface BankTransaction {
  id: string;
  dateLabel: string;
  title: string;
  category: "dividend" | "compound" | "support" | "housing";
  amountAZN: number;
  accountLabel: string;
}

export interface EconomicProjection {
  yearsAhead: number;
  targetYear: number;
  memberSnapshots: CitizenCapitalSnapshot[];
  totalHouseholdCapitalAZN: number;
  totalChildFutureCapitalAZN: number;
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
    monthlyCapitalDividend: number;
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
