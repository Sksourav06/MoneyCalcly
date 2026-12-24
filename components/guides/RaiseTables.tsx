import { calculatorShareHref } from "@/lib/calculator-sharing";
import { FEDERAL_TAX_YEAR } from "@/lib/data/us-federal-tax";
import { calculateRaiseAfterTax, EXAMPLE_RAISES } from "@/lib/formulas/raiseAfterTax";
import { formatCurrency } from "@/lib/utils/format";

// Tables for the raise guide (content/guides/raise-calculator.mdx), computed with the raise
// calculator's own after-tax formula, so they change when the tax data does.

/** Starting salaries compared in the table. */
export const RAISE_TABLE_SALARIES = [50_000, 75_000, 150_000] as const;

const usd = (n: number) => formatCurrency(n, { decimals: 2 });

/** Take-home gain for a raise: single filer, no state income tax, no 401(k). */
export function monthlyTakeHomeGain(salary: number, raise: number): number {
  const r = calculateRaiseAfterTax({
    currentSalary: salary,
    value: raise,
    mode: "amount",
    filing: "single",
    state: null,
    k401Percent: 0,
  });
  if (!r) throw new Error(`No after-tax result for a $${raise} raise on $${salary}`);
  return r.takeHomePerMonth;
}

/** Raise calculator link set to after-tax mode for this salary and raise. */
export function raiseHref(salary: number, raise: number) {
  const q = new URLSearchParams({
    salary: String(salary),
    raise: String(raise),
    mode: "amount",
    tax: "after",
  });
  return calculatorShareHref("/salary/raise-calculator", q);
}

/** Monthly take-home gain for $5k-$20k raises at three starting salaries. */
export function RaiseTakeHomeTable() {
  return (
    <div
      className="my-6 overflow-x-auto"
      role="region"
      aria-label="Raise take-home table"
      tabIndex={0}
    >
      <table style={{ margin: 0 }}>
        <caption className="mb-2 text-left text-sm text-zinc-600">
          Extra take-home pay per month after a raise. {FEDERAL_TAX_YEAR} federal income tax, Social
          Security and Medicare for a single filer with the standard deduction, no state income tax
          (as in Texas or Florida), no 401(k) or other pre-tax deductions.
        </caption>
        <thead>
          <tr>
            <th scope="col">Raise</th>
            <th scope="col">Gross per month</th>
            {RAISE_TABLE_SALARIES.map((s) => (
              <th key={s} scope="col">
                Take-home from {formatCurrency(s, { decimals: 0 })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {EXAMPLE_RAISES.map((raise) => (
            <tr key={raise}>
              <th scope="row">{formatCurrency(raise, { decimals: 0 })} a year</th>
              <td>{usd(raise / 12)}</td>
              {RAISE_TABLE_SALARIES.map((s) => (
                <td key={s}>
                  <a href={raiseHref(s, raise)}>{usd(monthlyTakeHomeGain(s, raise))}</a>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One monthly take-home figure, for use inside guide sentences. */
export function RaiseMonthlyGain({ salary, raise }: { salary: number; raise: number }) {
  return <strong>{usd(monthlyTakeHomeGain(salary, raise))}</strong>;
}
