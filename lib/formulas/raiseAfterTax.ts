// How much of a raise you keep: the paycheck estimate (lib/formulas/paycheck.ts) run on the old
// and the new salary, and the difference. Pure functions, no formatting.
//
// Assumes bi-weekly pay, no pre-tax health premium and no local tax; the 401(k) percentage
// applies to both salaries. Federal and state figures are those of the chosen tax year in lib/data
// (a state without published 2027 rules keeps its 2026 figures; the result's stateYear says so).

import type { FilingStatus, TaxYear } from "@/lib/data/us-federal-tax";
import type { UsState } from "@/lib/data/us-states/types";
import { calculatePaycheck, type PaycheckResult } from "./paycheck";
import { calculateRaise, type RaiseMode, type RaiseResult } from "./salary";
import { roundCents } from "./loan";

export interface RaiseAfterTaxInput {
  currentSalary: number;
  /** The raise as a percent of salary or a yearly dollar amount, as `mode` says. */
  value: number;
  mode: RaiseMode;
  filing: FilingStatus;
  /** null = federal taxes only. */
  state: UsState | null;
  /** Pre-tax 401(k) contribution as a percent of gross pay, on both salaries. */
  k401Percent: number;
  /** Tax year for federal and state figures. Default 2026. */
  year?: TaxYear;
}

/** Yearly change between the two salaries; positive means more. */
export interface RaiseChange {
  gross: number;
  /** Extra federal, Social Security, Medicare, state income and state payroll tax. */
  taxes: number;
  k401: number;
  takeHome: number;
}

export interface RaiseAfterTaxResult {
  raise: RaiseResult;
  before: PaycheckResult;
  after: PaycheckResult;
  perYear: RaiseChange;
  /** Take-home increase per month (yearly ÷ 12) and per bi-weekly paycheck (yearly ÷ 26). */
  takeHomePerMonth: number;
  takeHomePerPaycheck: number;
  /** Share of the gross raise you keep after taxes and the extra 401(k), in percent. */
  keptPercent: number;
}

/** Tax and take-home change from a raise, or null for invalid input. */
export function calculateRaiseAfterTax(input: RaiseAfterTaxInput): RaiseAfterTaxResult | null {
  const raise = calculateRaise(input.currentSalary, input.value, input.mode);
  if (!raise) return null;
  const paycheck = (annualGross: number) =>
    calculatePaycheck({
      annualGross,
      frequency: "biweekly",
      filing: input.filing,
      k401Percent: input.k401Percent,
      healthPerPaycheck: 0,
      state: input.state,
      year: input.year,
    });
  const before = paycheck(input.currentSalary);
  const after = paycheck(raise.newSalary);
  if (!before || !after) return null;

  const a = before.annual;
  const b = after.annual;
  const taxes = (x: typeof a) =>
    x.federalIncomeTax +
    x.socialSecurity +
    x.medicare +
    x.stateIncomeTax +
    x.statePayrollTaxes.reduce((s, p) => s + p.amount, 0);
  const perYear: RaiseChange = {
    gross: roundCents(b.gross - a.gross),
    taxes: roundCents(taxes(b) - taxes(a)),
    k401: roundCents(b.k401 - a.k401),
    takeHome: roundCents(b.takeHome - a.takeHome),
  };
  return {
    raise,
    before,
    after,
    perYear,
    takeHomePerMonth: roundCents(perYear.takeHome / 12),
    takeHomePerPaycheck: roundCents(perYear.takeHome / 26),
    keptPercent: perYear.gross === 0 ? 0 : (perYear.takeHome / perYear.gross) * 100,
  };
}

/** Raises shown in the guide table: monthly take-home gain for each, from the same salary. */
export const EXAMPLE_RAISES = [5_000, 10_000, 15_000, 20_000] as const;
