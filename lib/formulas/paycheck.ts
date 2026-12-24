// US paycheck estimate: federal income tax, FICA, state income tax, state payroll taxes and an
// optional local tax, annualized and split per paycheck. Pure functions, no formatting.
//
// Federal income tax uses the basic standard withholding schedule of the chosen tax year (2026 or
// 2027) for steady wages. Other Form W-4 entries and the final Form 1040 calculation are outside
// the model. A state that hasn't published 2027 rules keeps its 2026 figures (see stateRulesFor).

import {
  DEFAULT_TAX_YEAR,
  FEDERAL_BY_YEAR,
  MEDICARE,
  SOCIAL_SECURITY,
  type FilingStatus,
  type MarginalBracket,
  type TaxYear,
} from "@/lib/data/us-federal-tax";
import type {
  LocalTax,
  ScheduleRow,
  StateIncomeTax,
  StateYearRules,
  UsState,
} from "@/lib/data/us-states/types";
import { roundCents } from "./loan";

export const PAY_FREQUENCIES = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
} as const;

export type PayFrequency = keyof typeof PAY_FREQUENCIES;

export interface PaycheckInput {
  /** Gross pay for the year, before any deductions. */
  annualGross: number;
  frequency: PayFrequency;
  filing: FilingStatus;
  /** Pre-tax 401(k) contribution as a percent of gross pay (capped at the IRS limit). */
  k401Percent: number;
  /** Pre-tax (Section 125) health insurance premium taken from each paycheck. */
  healthPerPaycheck: number;
  /** null = federal taxes only. */
  state: UsState | null;
  /** Id of one of the state's `localTaxes` to include, if any. */
  localId?: string | null;
  /** Percent, for a local tax of kind "userRate" (e.g. 1 for 1%). */
  localRate?: number;
  /** Tax year for federal and state figures. Default 2026. */
  year?: TaxYear;
}

export interface PayrollTaxLine {
  label: string;
  amount: number;
}

/** Yearly amounts, in dollars and cents. */
export interface PaycheckAmounts {
  gross: number;
  federalIncomeTax: number;
  socialSecurity: number;
  medicare: number;
  stateIncomeTax: number;
  statePayrollTaxes: PayrollTaxLine[];
  localTax: number;
  k401: number;
  health: number;
  takeHome: number;
}

export interface PaycheckResult {
  annual: PaycheckAmounts;
  perPaycheck: PaycheckAmounts;
  paychecks: number;
  /** True when the 401(k) percentage was cut back to the IRS elective deferral limit. */
  k401Capped: boolean;
  federalTaxableIncome: number;
  stateWages: number;
  year: TaxYear;
  /** Year of the state figures used: 2026 when the state hasn't published the chosen year's. */
  stateYear: TaxYear | null;
}

/**
 * The state's withholding rules for a tax year. A state with no published 2027 rules falls back
 * to its 2026 figures, and `year` says so.
 */
export function stateRulesFor(state: UsState, year: TaxYear): StateYearRules & { year: TaxYear } {
  if (year === 2027 && state.rules2027) return { ...state.rules2027, year: 2027 };
  return {
    incomeTax: state.incomeTax,
    payrollTaxes: state.payrollTaxes,
    sources: state.sources,
    lastChecked: state.lastChecked,
    year: 2026,
  };
}

/** Tax on `taxable` from marginal brackets (each rate applies above its `over`). */
export function marginalTax(brackets: MarginalBracket[], taxable: number): number {
  if (!(taxable > 0)) return 0;
  let tax = 0;
  for (let i = 0; i < brackets.length; i++) {
    const lower = brackets[i].over;
    if (taxable <= lower) break;
    const upper = brackets[i + 1]?.over ?? Infinity;
    tax += (Math.min(taxable, upper) - lower) * brackets[i].rate;
  }
  return tax;
}

/** Tax from a withholding schedule: base + (taxable − over) × rate on the row `taxable` falls in. */
export function scheduleTax(rows: ScheduleRow[], taxable: number): number {
  if (!(taxable > 0)) return 0;
  let row = rows[0];
  for (const r of rows) if (taxable > r.over) row = r;
  return row.base + (taxable - row.over) * row.rate;
}

/** Estimated annual federal withholding for steady wages and basic Form W-4 settings. */
export function federalIncomeTax(
  wages: number,
  filing: FilingStatus,
  year: TaxYear = DEFAULT_TAX_YEAR,
): number {
  const { standardDeduction, brackets } = FEDERAL_BY_YEAR[year];
  const taxable = Math.max(0, wages - standardDeduction[filing]);
  return roundCents(marginalTax(brackets[filing], taxable));
}

/** Employee Social Security tax: 6.2% of wages up to the yearly wage base. */
export function socialSecurityTax(ficaWages: number, year: TaxYear = DEFAULT_TAX_YEAR): number {
  const wages = Math.max(0, ficaWages);
  const wageBase = FEDERAL_BY_YEAR[year].socialSecurityWageBase;
  return roundCents(Math.min(wages, wageBase) * SOCIAL_SECURITY.rate);
}

/** Employee Medicare tax: 1.45% of all wages plus 0.9% Additional Medicare Tax above $200,000. */
export function medicareTax(ficaWages: number): number {
  const wages = Math.max(0, ficaWages);
  const additional = Math.max(0, wages - MEDICARE.additionalThreshold) * MEDICARE.additionalRate;
  return roundCents(wages * MEDICARE.rate + additional);
}

/** State income tax withheld on annual state wages, following the state's method. */
export function stateIncomeTax(rules: StateIncomeTax, wages: number, filing: FilingStatus): number {
  if (!(wages > 0)) return 0;
  const lowIncome = rules.lowIncomeExemption?.[filing];
  if (lowIncome !== undefined && wages <= lowIncome) return 0;
  const taxable = Math.max(0, wages - rules.deduction[filing]);
  const top = rules.topIncome?.[filing];
  let tax: number;
  if (top && taxable >= top.threshold) {
    const rate = top.rates.filter((r) => taxable >= r.from).at(-1)?.rate ?? top.rates[0].rate;
    tax = taxable * rate;
  } else {
    tax = scheduleTax(rules.schedule[filing], taxable);
  }
  tax -= rules.credit?.[filing] ?? 0;
  return roundCents(Math.max(0, tax));
}

function localTax(
  local: LocalTax,
  stateWages: number,
  stateTax: number,
  filing: FilingStatus,
  userRate: number,
): number {
  switch (local.kind) {
    case "schedule":
      return roundCents(
        scheduleTax(local.schedule, Math.max(0, stateWages - local.deduction[filing])),
      );
    case "surcharge":
      return roundCents(stateTax * local.rate);
    case "userRate": {
      const rate = Math.min(Math.max(0, userRate), local.maxRate) / 100;
      return roundCents(Math.max(0, stateWages) * rate);
    }
  }
}

export function isValidPaycheck(input: PaycheckInput): boolean {
  const { annualGross, k401Percent, healthPerPaycheck, frequency } = input;
  const federalYear = FEDERAL_BY_YEAR[input.year ?? DEFAULT_TAX_YEAR];
  if (!federalYear) return false;
  const paychecks = PAY_FREQUENCIES[frequency];
  return (
    Number.isFinite(annualGross) &&
    annualGross > 0 &&
    Number.isFinite(k401Percent) &&
    k401Percent >= 0 &&
    k401Percent <= 100 &&
    Number.isFinite(healthPerPaycheck) &&
    healthPerPaycheck >= 0 &&
    paychecks !== undefined &&
    // Pre-tax deductions can't exceed pay.
    healthPerPaycheck * paychecks +
      Math.min(annualGross * (k401Percent / 100), federalYear.k401Limit) <=
      annualGross
  );
}

/** Full paycheck breakdown, or null for invalid input. */
export function calculatePaycheck(input: PaycheckInput): PaycheckResult | null {
  if (!isValidPaycheck(input)) return null;
  const { filing, state } = input;
  const year = input.year ?? DEFAULT_TAX_YEAR;
  const federalYear = FEDERAL_BY_YEAR[year];
  const paychecks = PAY_FREQUENCIES[input.frequency];
  const gross = roundCents(input.annualGross);

  const k401Wanted = roundCents((gross * input.k401Percent) / 100);
  const k401 = Math.min(k401Wanted, federalYear.k401Limit);
  const health = roundCents(input.healthPerPaycheck * paychecks);

  // 401(k) deferrals reduce income-tax wages but not Social Security/Medicare wages; Section 125
  // health premiums reduce both.
  const federalWages = gross - k401 - health;
  const ficaWages = gross - health;

  const federal = federalIncomeTax(federalWages, filing, year);
  const socialSecurity = socialSecurityTax(ficaWages, year);
  const medicare = medicareTax(ficaWages);

  let stateWages = 0;
  let stateTax = 0;
  const payroll: PayrollTaxLine[] = [];
  let local = 0;
  let stateYear: TaxYear | null = null;
  if (state) {
    const yearRules = stateRulesFor(state, year);
    stateYear = yearRules.year;
    const rules = yearRules.incomeTax;
    stateWages = rules
      ? gross - (rules.excludes401k ? k401 : 0) - (rules.excludesHealth ? health : 0)
      : ficaWages;
    stateTax = rules ? stateIncomeTax(rules, stateWages, filing) : 0;
    for (const t of yearRules.payrollTaxes) {
      const base = t.base === "gross" ? gross : ficaWages;
      const amount = Math.min(base * t.rate, t.annualCap ?? Infinity);
      payroll.push({ label: t.label, amount: roundCents(Math.max(0, amount)) });
    }
    const chosen = state.localTaxes.find((l) => l.id === input.localId);
    if (chosen) local = localTax(chosen, stateWages, stateTax, filing, input.localRate ?? 0);
  }

  const annual = withTakeHome({
    gross,
    federalIncomeTax: federal,
    socialSecurity,
    medicare,
    stateIncomeTax: stateTax,
    statePayrollTaxes: payroll,
    localTax: local,
    k401,
    health,
  });
  const per = (n: number) => roundCents(n / paychecks);
  const perPaycheck = withTakeHome({
    gross: per(gross),
    federalIncomeTax: per(federal),
    socialSecurity: per(socialSecurity),
    medicare: per(medicare),
    stateIncomeTax: per(stateTax),
    statePayrollTaxes: payroll.map((p) => ({ label: p.label, amount: per(p.amount) })),
    localTax: per(local),
    k401: per(k401),
    // Entered per paycheck, so it stays exact.
    health: roundCents(input.healthPerPaycheck),
  });

  return {
    annual,
    perPaycheck,
    paychecks,
    k401Capped: k401 < k401Wanted,
    federalTaxableIncome: Math.max(0, federalWages - federalYear.standardDeduction[filing]),
    stateWages,
    year,
    stateYear,
  };
}

function withTakeHome(a: Omit<PaycheckAmounts, "takeHome">): PaycheckAmounts {
  const deductions =
    a.federalIncomeTax +
    a.socialSecurity +
    a.medicare +
    a.stateIncomeTax +
    a.statePayrollTaxes.reduce((s, p) => s + p.amount, 0) +
    a.localTax +
    a.k401 +
    a.health;
  return { ...a, takeHome: roundCents(a.gross - deductions) };
}
