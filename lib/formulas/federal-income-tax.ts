import { FEDERAL_BY_YEAR, type FilingStatus, type TaxYear } from "@/lib/data/us-federal-tax";
import { marginalTax } from "./paycheck";
import { roundCents } from "./loan";

// Figures and sources for both years live in lib/data/us-federal-tax.ts (FEDERAL_BY_YEAR).
export type FederalIncomeTaxYear = TaxYear;

export function estimateFederalIncomeTax(
  year: FederalIncomeTaxYear,
  filing: FilingStatus,
  income: number,
) {
  if (!Number.isFinite(income) || income < 0) return null;

  const { standardDeduction: deductions, brackets } = FEDERAL_BY_YEAR[year];
  const standardDeduction = deductions[filing];
  const taxableIncome = Math.max(0, roundCents(income - standardDeduction));
  return {
    standardDeduction,
    taxableIncome,
    tax: roundCents(marginalTax(brackets[filing], taxableIncome)),
  };
}
