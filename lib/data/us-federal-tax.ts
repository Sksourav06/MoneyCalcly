// US federal payroll taxes for 2026 (CLAUDE.md rule 4: official source + date checked).
//
// Income tax brackets and standard deduction: IRS Rev. Proc. 2025-32, section 4.01 tables 1-3
// and section 4.14, https://www.irs.gov/pub/irs-drop/rp-25-32.pdf ; also the IRS news release
// https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill
// Social Security wage base: SSA, https://www.ssa.gov/oact/cola/cbb.html
// Social Security and Medicare rates, Additional Medicare Tax withholding threshold: IRS Topic 751,
// https://www.irs.gov/taxtopics/tc751
// Federal inputs last checked: 2026-12-05.

import { US_401K as US_401K_2026 } from "./us-retirement";

export type FilingStatus = "single" | "married" | "head";

export const FILING_STATUSES: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single" },
  { value: "married", label: "Married filing jointly" },
  { value: "head", label: "Head of household" },
];

/** One marginal bracket: `rate` applies to taxable income above `over`. */
export interface MarginalBracket {
  over: number;
  rate: number;
}

export const FEDERAL_TAX_YEAR = 2026;

export const FEDERAL_STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 16_100,
  married: 32_200,
  head: 24_150,
};

export const FEDERAL_BRACKETS: Record<FilingStatus, MarginalBracket[]> = {
  single: [
    { over: 0, rate: 0.1 },
    { over: 12_400, rate: 0.12 },
    { over: 50_400, rate: 0.22 },
    { over: 105_700, rate: 0.24 },
    { over: 201_775, rate: 0.32 },
    { over: 256_225, rate: 0.35 },
    { over: 640_600, rate: 0.37 },
  ],
  married: [
    { over: 0, rate: 0.1 },
    { over: 24_800, rate: 0.12 },
    { over: 100_800, rate: 0.22 },
    { over: 211_400, rate: 0.24 },
    { over: 403_550, rate: 0.32 },
    { over: 512_450, rate: 0.35 },
    { over: 768_700, rate: 0.37 },
  ],
  head: [
    { over: 0, rate: 0.1 },
    { over: 17_700, rate: 0.12 },
    { over: 67_450, rate: 0.22 },
    { over: 105_700, rate: 0.24 },
    { over: 201_750, rate: 0.32 },
    { over: 256_200, rate: 0.35 },
    { over: 640_600, rate: 0.37 },
  ],
};

export const SOCIAL_SECURITY = {
  /** Employee share. */
  rate: 0.062,
  /** Wages above this in a calendar year are not taxed for Social Security. */
  wageBase: 184_500,
} as const;

export const MEDICARE = {
  /** Employee share, no wage cap. */
  rate: 0.0145,
  /** Additional Medicare Tax, withheld on wages above the threshold whatever the filing status. */
  additionalRate: 0.009,
  additionalThreshold: 200_000,
} as const;

/** Employee 401(k) elective deferral limit under age 50 (lib/data/us-retirement.ts). */
export { US_401K } from "./us-retirement";

// ---- Tax years ------------------------------------------------------------------------------

export type TaxYear = 2026 | 2027;

/** Years the paycheck and raise calculators offer, and the one they open on. */
export const TAX_YEARS: TaxYear[] = [2026, 2027];
export const DEFAULT_TAX_YEAR: TaxYear = 2026;

/** Federal figures that change each year. Medicare rates and the $200,000 threshold don't. */
export interface FederalYear {
  standardDeduction: Record<FilingStatus, number>;
  brackets: Record<FilingStatus, MarginalBracket[]>;
  socialSecurityWageBase: number;
  /** Employee 401(k) elective deferral limit, under age 50. */
  k401Limit: number;
}

const RATES = [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
const brackets = (thresholds: number[]) => thresholds.map((over, i) => ({ over, rate: RATES[i] }));

export const FEDERAL_BY_YEAR: Record<TaxYear, FederalYear> = {
  2026: {
    standardDeduction: FEDERAL_STANDARD_DEDUCTION,
    brackets: FEDERAL_BRACKETS,
    socialSecurityWageBase: SOCIAL_SECURITY.wageBase,
    k401Limit: US_401K_2026.electiveDeferralLimit,
  },
  // 2027 (checked 2026-12-24):
  // Brackets and standard deduction: IRS Rev. Proc. 2026-35, sections 3.01 (tables 1-3) and 3.15,
  // Internal Revenue Bulletin 2026-48, https://www.irs.gov/irb/2026-48_irb ; IRS news release
  // IR-2026-133, https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts
  // Social Security wage base $192,300 and the 7.65% employee rate: SSA 2027 COLA fact sheet,
  // https://www.ssa.gov/news/en/cola/factsheets/2027.html
  // 401(k) limit $25,500: IRS IR-2026-136,
  // https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500
  2027: {
    standardDeduction: { single: 16_600, married: 33_200, head: 24_925 },
    brackets: {
      single: brackets([0, 12_800, 52_025, 109_125, 208_325, 264_550, 661_375]),
      married: brackets([0, 25_600, 104_050, 218_250, 416_650, 529_100, 793_650]),
      head: brackets([0, 18_250, 69_650, 109_100, 208_300, 264_550, 661_350]),
    },
    socialSecurityWageBase: 192_300,
    k401Limit: 25_500,
  },
};
