// Social Security cost-of-living adjustment and Medicare Part B premiums (CLAUDE.md rule 4).
//
// COLA 3.6% for 2027: SSA 2027 COLA fact sheet, https://www.ssa.gov/news/en/cola/factsheets/2027.html
// How a COLA is applied and rounded (new amount truncated to the dime; Part B premium subtracted;
// result truncated to the dollar): SSA Office of the Chief Actuary, "Application of COLA to a
// Retirement Benefit", https://www.ssa.gov/oact/cola/colaapplic.html
// Part B standard monthly premium $209.40 for 2027 ($202.90 in 2026): CMS fact sheet "2027
// Medicare Parts A & B Premiums and Deductibles" (November 17, 2026),
// https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles
// Last checked: 2026-12-24.

export const COLA_YEAR = 2027;

/** 2027 cost-of-living adjustment, as a fraction. */
export const COLA_2027 = 0.036;

/** Standard monthly Medicare Part B premium. Higher incomes pay more (IRMAA). */
export const PART_B_PREMIUM = { 2026: 202.9, 2027: 209.4 } as const;

export const COLA_SOURCES = [
  {
    label: "SSA: 2027 COLA fact sheet",
    url: "https://www.ssa.gov/news/en/cola/factsheets/2027.html",
  },
  {
    label: "SSA: Application of COLA to a retirement benefit",
    url: "https://www.ssa.gov/oact/cola/colaapplic.html",
  },
  {
    label: "CMS: 2027 Medicare Parts A & B premiums and deductibles",
    url: "https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles",
  },
] as const;
