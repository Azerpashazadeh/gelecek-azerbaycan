import {
  EconomicProjection,
  FamilyMember,
  Household,
  LifeStageInfo,
} from "@/types/citizen";

export const BASE_YEAR = 2026;
export const BASE_MONTH = 12;

/**
 * Transparent macroeconomic simulation constants for "Gələcək Azərbaycan".
 * Designed as an adjustable, realistic sovereign-wealth + social-equity model.
 */
export const SIMULATION_CONSTANTS = {
  adultEnergyDividendAZN: 420, // Monthly oil/gas sovereign wealth fund dividend per adult (18+)
  childEnergyDividendAZN: 260, // Monthly sovereign dividend deposited for each child (<18)
  socialHomeBaseValueAZN: 95000, // Value of a family's debt-free social housing unit
  realLifeAnnualRentInflation: 0.06, // 6% average annual rent increase in real-life baseline
  futureAzHealthEduSavingsFactor: 0.18, // 18% lower household out-of-pocket costs due to free quality healthcare & education
};

export function calculateAge(
  birthYear: number,
  birthMonth: number,
  yearsAhead = 0
): number {
  const targetYear = BASE_YEAR + yearsAhead;
  let age = targetYear - birthYear;
  if (birthMonth > BASE_MONTH) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function getLifeStage(age: number): LifeStageInfo {
  if (age <= 2) {
    return {
      key: "baby",
      label: "Körpə",
      rights: ["Pulsuz ana-uşaq tibbi baxımı", "Körpə qida və baxım dəstəyi"],
      monthlyAllowanceAZN: 180,
    };
  }
  if (age <= 5) {
    return {
      key: "toddler",
      label: "Bağça yaşı",
      rights: ["Pulsuz dövlət bağçası", "Erkən inkişaf və dil proqramı"],
      monthlyAllowanceAZN: 150,
    };
  }
  if (age <= 12) {
    return {
      key: "school",
      label: "Məktəbli",
      rights: [
        "Pulsuz müasir məktəb + isti yemək",
        "Hər şagirdə planşet və dərnək dəstəyi",
      ],
      monthlyAllowanceAZN: 140,
    };
  }
  if (age <= 17) {
    return {
      key: "teen",
      label: "Yeniyetmə",
      rights: [
        "Xarici dil və kodlaşdırma akademiyası",
        "Ölkədaxili pulsuz Sürət Qatarı kartı",
      ],
      monthlyAllowanceAZN: 160,
    };
  }
  if (age <= 34) {
    return {
      key: "young_adult",
      label: "Gənc vətəndaş",
      rights: [
        "Pulsuz universitet / peşə təhsili",
        "Faizsiz ilk mənzil və startap fondu",
      ],
      monthlyAllowanceAZN: 120,
    };
  }
  if (age <= 59) {
    return {
      key: "adult",
      label: "Yetkin vətəndaş",
      rights: [
        "Tam pulsuz icbari tibbi sığorta",
        "Şəffaf Neft-Qaz Rifah Fondu payı",
      ],
      monthlyAllowanceAZN: 0,
    };
  }
  return {
    key: "senior",
    label: "Ağsaqqal / Ağbirçək",
    rights: [
      "Layiqli təqaüd + pulsuz dərman təminatı",
      "Ölkədaxili pulsuz nəqliyyat və sanatoriya",
    ],
    monthlyAllowanceAZN: 450,
  };
}

export function getMemberMonthlyFutureSupport(
  member: FamilyMember,
  yearsAhead: number
): { energyDividend: number; ageSupport: number; age: number; stage: LifeStageInfo } {
  const age = calculateAge(member.birthYear, member.birthMonth, yearsAhead);
  const stage = getLifeStage(age);
  const energyDividend =
    age >= 18
      ? SIMULATION_CONSTANTS.adultEnergyDividendAZN
      : SIMULATION_CONSTANTS.childEnergyDividendAZN;

  return {
    energyDividend,
    ageSupport: stage.monthlyAllowanceAZN,
    age,
    stage,
  };
}

export function calculateEconomicComparison(
  household: Household,
  yearsAhead: number
): EconomicProjection {
  const { finances, members } = household;
  const months = Math.max(1, yearsAhead * 12);

  // Real-life monthly values at target year
  const rentMultiplier = Math.pow(
    1 + SIMULATION_CONSTANTS.realLifeAnnualRentInflation,
    yearsAhead
  );
  const realMonthlyRent = finances.isRenting
    ? Math.round(finances.monthlyRentAZN * rentMultiplier)
    : 0;

  // Approximate cumulative rent paid over yearsAhead
  let cumulativeRentPaid = 0;
  if (finances.isRenting && yearsAhead > 0) {
    for (let y = 0; y < yearsAhead; y++) {
      cumulativeRentPaid +=
        finances.monthlyRentAZN *
        Math.pow(1 + SIMULATION_CONSTANTS.realLifeAnnualRentInflation, y) *
        12;
    }
    cumulativeRentPaid = Math.round(cumulativeRentPaid);
  }

  // Approximate bank debt repayment (with typical ~18% annual interest drag)
  const effectiveDebtTotal = Math.round(finances.totalBankDebtAZN * 1.18);
  const totalScheduledDebtPayments =
    yearsAhead > 0 ? finances.monthlyDebtPaymentAZN * months : 0;
  const cumulativeDebtPaid = Math.min(
    effectiveDebtTotal,
    totalScheduledDebtPayments
  );
  const remainingDebt = Math.max(0, effectiveDebtTotal - cumulativeDebtPaid);
  const realMonthlyDebt = remainingDebt > 0 ? finances.monthlyDebtPaymentAZN : 0;

  const realMonthlyNet =
    finances.monthlyHouseholdIncomeAZN -
    finances.monthlyLivingExpensesAZN -
    realMonthlyRent -
    realMonthlyDebt;

  // Gələcək Azərbaycan monthly values at target year
  let monthlyEnergyDividend = 0;
  let monthlyAgeRightsSupport = 0;

  for (const member of members) {
    const support = getMemberMonthlyFutureSupport(member, yearsAhead);
    monthlyEnergyDividend += support.energyDividend;
    monthlyAgeRightsSupport += support.ageSupport;
  }

  // Lower out-of-pocket living expenses because healthcare & education are free and high-quality
  const futureMonthlyExpenses = Math.round(
    finances.monthlyLivingExpensesAZN *
      (1 - SIMULATION_CONSTANTS.futureAzHealthEduSavingsFactor)
  );

  // No rent (social housing provided) and no predatory bank debt burden
  const futureMonthlyTotalIncome =
    finances.monthlyHouseholdIncomeAZN +
    monthlyEnergyDividend +
    monthlyAgeRightsSupport;
  const futureMonthlyNet = Math.max(
    0,
    futureMonthlyTotalIncome - futureMonthlyExpenses
  );

  // Cumulative savings in Gələcək Azərbaycan over yearsAhead (averaging year 0..yearsAhead)
  let cumulativeSavings = 0;
  if (yearsAhead > 0) {
    for (let y = 0; y < yearsAhead; y++) {
      let yearlyDividend = 0;
      let yearlyAgeSupport = 0;
      for (const m of members) {
        const s = getMemberMonthlyFutureSupport(m, y);
        yearlyDividend += s.energyDividend * 12;
        yearlyAgeSupport += s.ageSupport * 12;
      }
      const yearlyNet = Math.max(
        0,
        finances.monthlyHouseholdIncomeAZN * 12 +
          yearlyDividend +
          yearlyAgeSupport -
          futureMonthlyExpenses * 12
      );
      cumulativeSavings += yearlyNet;
    }
    cumulativeSavings = Math.round(cumulativeSavings);
  }

  const homeEquityAZN = SIMULATION_CONSTANTS.socialHomeBaseValueAZN;
  const monthlyDifferenceAZN = futureMonthlyNet - realMonthlyNet;
  const cumulativeAdvantageAZN =
    cumulativeSavings +
    cumulativeRentPaid +
    cumulativeDebtPaid +
    (finances.isRenting ? homeEquityAZN : 0);

  return {
    yearsAhead,
    targetYear: BASE_YEAR + yearsAhead,
    realLife: {
      monthlyIncome: finances.monthlyHouseholdIncomeAZN,
      monthlyExpenses: finances.monthlyLivingExpensesAZN,
      monthlyRent: realMonthlyRent,
      monthlyDebt: realMonthlyDebt,
      monthlyNet: realMonthlyNet,
      cumulativeRentPaid,
      cumulativeDebtPaid,
      remainingDebt,
      ownsHome: !finances.isRenting,
    },
    futureAz: {
      monthlyEarnedIncome: finances.monthlyHouseholdIncomeAZN,
      monthlyEnergyDividend,
      monthlyAgeRightsSupport,
      monthlyTotalIncome: futureMonthlyTotalIncome,
      monthlyLivingExpenses: futureMonthlyExpenses,
      monthlyRent: 0,
      monthlyDebt: 0,
      monthlyNetSavings: futureMonthlyNet,
      cumulativeSavings,
      ownsHome: true,
      homeEquityAZN,
    },
    monthlyDifferenceAZN,
    cumulativeAdvantageAZN,
  };
}

export function formatAZN(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(Math.round(amount));
  return `${sign}${abs.toLocaleString("en-US").replace(/,/g, " ")} ₼`;
}
