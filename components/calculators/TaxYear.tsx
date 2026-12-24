"use client";

import { Select } from "@/components/ui/Select";
import { DEFAULT_TAX_YEAR, TAX_YEARS, type TaxYear } from "@/lib/data/us-federal-tax";

// Tax year picker shared by the paycheck and raise calculators.

const YEAR_VALUES = TAX_YEARS.map(String) as ["2026", "2027"];

/** URL-state spec for the `year` parameter. */
export const TAX_YEAR_SCHEMA = {
  type: "enum",
  default: String(DEFAULT_TAX_YEAR) as "2026",
  values: YEAR_VALUES,
} as const;

export type TaxYearValue = (typeof YEAR_VALUES)[number];

const options = YEAR_VALUES.map((y) => ({ value: y, label: y }));

export function TaxYearSelect({
  value,
  onChange,
}: {
  value: TaxYearValue;
  onChange: (next: TaxYearValue) => void;
}) {
  return (
    <Select
      label="Tax year"
      value={value}
      options={options}
      onChange={onChange}
      hint="Federal brackets, Social Security wage base and 401(k) limit for that year"
    />
  );
}

/** Shown when a state hasn't published the chosen year's withholding rules. */
export function stateYearNote(stateName: string, year: TaxYear): string {
  return `${stateName} hasn't published its ${year} withholding tables yet, so ${stateName} tax uses its ${year - 1} figures. Federal tax, Social Security and Medicare use ${year} figures.`;
}
