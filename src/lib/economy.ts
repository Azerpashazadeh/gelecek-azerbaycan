import {
  BankTransaction,
  CitizenCapitalSnapshot,
  EconomicProjection,
  FamilyMember,
  Household,
  LifeStageInfo,
} from "@/types/citizen";

export const BASE_YEAR = 2026;
export const BASE_MONTH = 12;

/**
 * Sovereign Wealth Fund Model ("Vətəndaş Kapital Fondu")
 * Combines:
 *  - Norway GPFG 3% Rule: Principal is NEVER spent; 6% real annual yield -> 3% dividend + 3% compounded back.
 *  - Alaska APF: Personal sovereign share registered in every citizen's name.
 *  - Singapore CPF / Baby Bonus: Children (<18) compound 100% of yield + annual sovereign grant until age 18,
 *    and families access 0%-interest Social Housing backed by the national fund.
 */
export const SOVEREIGN_FUND_RULES = {
  annualRealYieldRate: 0.06, // 6% long-term global diversified real yield
  adultDividendPayoutRate: 0.03, // Norway 3% sustainable payout rule
  adultReinvestRate: 0.03, // Remaining 3% grows principal forever
  adultInitialCapitalAZN: 120000, // Initial personal sovereign capital for adults (18+)
  childInitialCapitalAZN: 45000, // Initial personal sovereign capital for children (<18)
  childAnnualResourceGrantAZN: 2400, // Annual energy-fund top-up for minors
  socialHomeBaseValueAZN: 95000, // 0%-interest social home equity value
  realLifeAnnualRentInflation: 0.06,
  futureAzHealthEduSavingsFactor: 0.18,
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
      rights: ["Pulsuz ana-uşaq tibbi baxımı", "Uşaq Kapital Hesabı (6% artım)"],
      monthlyAllowanceAZN: 160,
    };
  }
  if (age <= 5) {
    return {
      key: "toddler",
      label: "Bağça yaşı",
      rights: ["Pulsuz dövlət bağçası", "Uşaq Kapital Hesabı (6% artım)"],
      monthlyAllowanceAZN: 140,
    };
  }
  if (age <= 12) {
    return {
      key: "school",
      label: "Məktəbli",
      rights: ["Pulsuz müasir məktəb + isti yemək", "Rəqəmsal təhsil dəstəyi"],
      monthlyAllowanceAZN: 130,
    };
  }
  if (age <= 17) {
    return {
      key: "teen",
      label: "Yeniyetmə",
      rights: ["Dil & Texnologiya Akademiyası", "Pulsuz Sürət Qatarı kartı"],
      monthlyAllowanceAZN: 150,
    };
  }
  if (age <= 34) {
    return {
      key: "young_adult",
      label: "Gənc vətəndaş",
      rights: ["Pulsuz universitet / peşə", "0% faizli ilk mənzil və startap"],
      monthlyAllowanceAZN: 100,
    };
  }
  if (age <= 59) {
    return {
      key: "adult",
      label: "Yetkin vətəndaş",
      rights: ["Tam pulsuz tibbi sığorta", "Vətəndaş Kapitalı (3% aylıq temettü)"],
      monthlyAllowanceAZN: 0,
    };
  }
  return {
    key: "senior",
    label: "Ağsaqqal / Ağbirçək",
    rights: ["Layiqli təqaüd + pulsuz dərman", "Pulsuz nəqliyyat & sanatoriya"],
    monthlyAllowanceAZN: 450,
  };
}

function generateBankIdentifiers(citizenNumber: string) {
  const digits = citizenNumber.replace(/\D/g, "").padStart(6, "1");
  const last4 = digits.slice(-4);
  const mid4 = `${digits.slice(0, 2)}88`;
  return {
    iban: `AZ88 GABK 0000 0000 00${digits}`,
    cardNumberMasked: `4588 •••• •••• ${last4}`,
    cardNumberFull: `4588 2026 ${mid4} ${last4}`,
    cardExpiry: "12/31",
  };
}

/**
 * Simulates a single citizen's Sovereign Capital Account year-by-year from Year 0 to `yearsAhead`.
 * Handles seamless transition when a child turns 18!
 */
export function getCitizenCapitalSnapshot(
  member: FamilyMember,
  yearsAhead: number
): CitizenCapitalSnapshot {
  const startAge = calculateAge(member.birthYear, member.birthMonth, 0);
  let principal =
    startAge < 18
      ? SOVEREIGN_FUND_RULES.childInitialCapitalAZN
      : SOVEREIGN_FUND_RULES.adultInitialCapitalAZN;

  for (let y = 0; y < yearsAhead; y++) {
    const ageThisYear = startAge + y;
    if (ageThisYear < 18) {
      // Child account: 100% of 6% yield compounds + annual resource grant
      principal =
        principal * (1 + SOVEREIGN_FUND_RULES.annualRealYieldRate) +
        SOVEREIGN_FUND_RULES.childAnnualResourceGrantAZN;
    } else {
      // Adult account: 3% paid out monthly as dividend, 3% reinvested into principal
      principal =
        principal * (1 + SOVEREIGN_FUND_RULES.adultReinvestRate);
    }
  }

  const currentAge = startAge + yearsAhead;
  const stage = getLifeStage(currentAge);
  const isChildAccount = currentAge < 18;
  const roundedPrincipal = Math.round(principal);
  const annualFundYieldAZN = Math.round(
    roundedPrincipal * SOVEREIGN_FUND_RULES.annualRealYieldRate
  );

  const monthlyDividendAZN = isChildAccount
    ? 0
    : Math.round(
        (roundedPrincipal * SOVEREIGN_FUND_RULES.adultDividendPayoutRate) / 12
      );

  const annualReinvestedAZN = isChildAccount
    ? annualFundYieldAZN + SOVEREIGN_FUND_RULES.childAnnualResourceGrantAZN
    : Math.round(
        roundedPrincipal * SOVEREIGN_FUND_RULES.adultReinvestRate
      );

  const bankIds = generateBankIdentifiers(member.citizenNumber);

  return {
    memberId: member.id,
    age: currentAge,
    stage,
    isChildAccount,
    capitalPrincipalAZN: roundedPrincipal,
    annualFundYieldAZN,
    monthlyDividendAZN,
    annualReinvestedAZN,
    monthlyAgeSupportAZN: stage.monthlyAllowanceAZN,
    ...bankIds,
  };
}

export function getCitizenTransactions(
  snapshot: CitizenCapitalSnapshot,
  targetYear: number
): BankTransaction[] {
  const list: BankTransaction[] = [];

  if (!snapshot.isChildAccount) {
    list.push({
      id: `tx-div-${snapshot.memberId}`,
      dateLabel: `01.12.${targetYear}`,
      title: "Milli Gələcək Fondu · Aylıq Temettü (3% qaydası)",
      category: "dividend",
      amountAZN: snapshot.monthlyDividendAZN,
      accountLabel: "Cari Hesab",
    });
  }

  list.push({
    id: `tx-comp-${snapshot.memberId}`,
    dateLabel: `01.12.${targetYear}`,
    title: snapshot.isChildAccount
      ? "Uşaq Gələcək Hesabı · Aylıq Sərmayə Artımı (6% + Fond Payı)"
      : "Vətəndaş Kapitalı · Reinvestisiya Artımı (3%)",
    category: "compound",
    amountAZN: Math.round(snapshot.annualReinvestedAZN / 12),
    accountLabel: snapshot.isChildAccount
      ? "Uşaq Gələcək Hesabı"
      : "Vətəndaş Kapital Hesabı",
  });

  if (snapshot.monthlyAgeSupportAZN > 0) {
    list.push({
      id: `tx-sup-${snapshot.memberId}`,
      dateLabel: `05.12.${targetYear}`,
      title: `${snapshot.stage.label} · Sosial Dəstək / Təqaüd`,
      category: "support",
      amountAZN: snapshot.monthlyAgeSupportAZN,
      accountLabel: "Cari Hesab",
    });
  }

  list.push({
    id: `tx-house-${snapshot.memberId}`,
    dateLabel: `10.12.${targetYear}`,
    title: "Sosial Mənzil & Faizsiz Kredit Zəmanəti",
    category: "housing",
    amountAZN: 0,
    accountLabel: "0% Faiz Qoruması",
  });

  return list;
}

export function calculateEconomicComparison(
  household: Household,
  yearsAhead: number
): EconomicProjection {
  const { finances, members } = household;
  const months = Math.max(1, yearsAhead * 12);

  // Real-life projection
  const rentMultiplier = Math.pow(
    1 + SOVEREIGN_FUND_RULES.realLifeAnnualRentInflation,
    yearsAhead
  );
  const realMonthlyRent = finances.isRenting
    ? Math.round(finances.monthlyRentAZN * rentMultiplier)
    : 0;

  let cumulativeRentPaid = 0;
  if (finances.isRenting && yearsAhead > 0) {
    for (let y = 0; y < yearsAhead; y++) {
      cumulativeRentPaid +=
        finances.monthlyRentAZN *
        Math.pow(1 + SOVEREIGN_FUND_RULES.realLifeAnnualRentInflation, y) *
        12;
    }
    cumulativeRentPaid = Math.round(cumulativeRentPaid);
  }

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

  // Sovereign Capital snapshots at `yearsAhead`
  const memberSnapshots = members.map((m) =>
    getCitizenCapitalSnapshot(m, yearsAhead)
  );

  let monthlyCapitalDividend = 0;
  let monthlyAgeRightsSupport = 0;
  let totalHouseholdCapitalAZN = 0;
  let totalChildFutureCapitalAZN = 0;

  for (const snap of memberSnapshots) {
    monthlyCapitalDividend += snap.monthlyDividendAZN;
    monthlyAgeRightsSupport += snap.monthlyAgeSupportAZN;
    totalHouseholdCapitalAZN += snap.capitalPrincipalAZN;
    if (snap.isChildAccount) {
      totalChildFutureCapitalAZN += snap.capitalPrincipalAZN;
    }
  }

  const futureMonthlyExpenses = Math.round(
    finances.monthlyLivingExpensesAZN *
      (1 - SOVEREIGN_FUND_RULES.futureAzHealthEduSavingsFactor)
  );

  const futureMonthlyTotalIncome =
    finances.monthlyHouseholdIncomeAZN +
    monthlyCapitalDividend +
    monthlyAgeRightsSupport;

  const futureMonthlyNet = Math.max(
    0,
    futureMonthlyTotalIncome - futureMonthlyExpenses
  );

  // Cumulative cash savings over yearsAhead
  let cumulativeSavings = 0;
  if (yearsAhead > 0) {
    for (let y = 0; y < yearsAhead; y++) {
      let yearlyDiv = 0;
      let yearlySup = 0;
      for (const m of members) {
        const s = getCitizenCapitalSnapshot(m, y);
        yearlyDiv += s.monthlyDividendAZN * 12;
        yearlySup += s.monthlyAgeSupportAZN * 12;
      }
      const yearlyNet = Math.max(
        0,
        finances.monthlyHouseholdIncomeAZN * 12 +
          yearlyDiv +
          yearlySup -
          futureMonthlyExpenses * 12
      );
      cumulativeSavings += yearlyNet;
    }
    cumulativeSavings = Math.round(cumulativeSavings);
  }

  const homeEquityAZN = SOVEREIGN_FUND_RULES.socialHomeBaseValueAZN;
  const monthlyDifferenceAZN = futureMonthlyNet - realMonthlyNet;
  const cumulativeAdvantageAZN =
    cumulativeSavings +
    cumulativeRentPaid +
    cumulativeDebtPaid +
    (finances.isRenting ? homeEquityAZN : 0);

  return {
    yearsAhead,
    targetYear: BASE_YEAR + yearsAhead,
    memberSnapshots,
    totalHouseholdCapitalAZN,
    totalChildFutureCapitalAZN,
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
      monthlyCapitalDividend,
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
