"use client";

import { Suspense } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { FEDERAL_BY_YEAR, FILING_STATUSES, type TaxYear } from "@/lib/data/us-federal-tax";
import { getUsState, US_STATES } from "@/lib/data/us-states";
import { calculateRaiseAfterTax } from "@/lib/formulas/raiseAfterTax";
import { calculateRaise } from "@/lib/formulas/salary";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { TAX_YEAR_SCHEMA, TaxYearSelect, stateYearNote } from "./TaxYear";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  salary: { min: 1, max: 100_000_000 },
  percent: { min: -100, max: 1_000 },
  amount: { min: -100_000_000, max: 100_000_000 },
  k401: { min: 0, max: 100 },
};

const schema = {
  salary: { type: "number", default: 60_000, ...LIMITS.salary },
  raise: { type: "number", default: 5, ...LIMITS.amount },
  mode: { type: "enum", default: "percent", values: ["percent", "amount"] },
  // After-tax mode is optional; the plain gross view stays the default.
  tax: { type: "enum", default: "gross", values: ["gross", "after"] },
  filing: { type: "enum", default: "single", values: ["single", "married", "head"] },
  state: { type: "enum", default: "none", values: ["none", ...US_STATES.map((s) => s.slug)] },
  k401: { type: "number", default: 0, ...LIMITS.k401 },
  year: TAX_YEAR_SCHEMA,
} as const;

type Values = ParamValues<typeof schema>;

const modeOptions = [
  { value: "percent", label: "%" },
  { value: "amount", label: "$" },
] as const;

const taxOptions = [
  { value: "gross", label: "Before tax (gross)" },
  { value: "after", label: "After tax (take-home)" },
] as const;

const stateOptions = [
  { value: "none", label: "Federal only (no state tax)" },
  ...US_STATES.map((s) => ({ value: s.slug, label: s.name })),
];

const signed = (n: number, decimals = 2) =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${formatCurrency(Math.abs(n), { decimals })}`;

export function RaiseCalculator() {
  return (
    <Suspense fallback={<RaiseCalculatorView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedRaiseCalculator />
    </Suspense>
  );
}

function ConnectedRaiseCalculator() {
  const [values, update] = useUrlState(schema);
  return <RaiseCalculatorView values={values} onChange={update} />;
}

function RaiseCalculatorView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { salary, raise, mode, tax, filing, k401 } = values;
  const afterTax = tax === "after";
  const state = values.state === "none" ? null : (getUsState(values.state) ?? null);
  const year = Number(values.year) as TaxYear;
  const raiseLimits = mode === "percent" ? LIMITS.percent : LIMITS.amount;
  const valid =
    inRange(salary, LIMITS.salary) &&
    inRange(raise, raiseLimits) &&
    (!afterTax || inRange(k401, LIMITS.k401));
  const r = valid ? calculateRaise(salary, raise, mode) : null;
  const t =
    r && afterTax
      ? calculateRaiseAfterTax({
          currentSalary: salary,
          value: raise,
          mode,
          filing,
          state,
          k401Percent: k401,
          year,
        })
      : null;

  return (
    <CalculatorShell
      title="Your raise"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Current annual salary"
            prefix="$"
            suffix="/yr"
            decimals={0}
            value={salary}
            onChange={(v) => onChange({ salary: v })}
            {...LIMITS.salary}
          />
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
            <NumberInput
              label="Raise"
              prefix={mode === "amount" ? "$" : undefined}
              suffix={mode === "percent" ? "%" : "/yr"}
              decimals={mode === "percent" ? 2 : 0}
              value={raise}
              onChange={(v) => onChange({ raise: v })}
              hint="Use a negative number for a pay cut"
              {...raiseLimits}
            />
            <Select
              label="As"
              value={mode}
              options={modeOptions}
              onChange={(next) => {
                if (next === mode || !inRange(salary, LIMITS.salary)) return;
                // Keep the same raise when switching between % and $.
                const converted =
                  next === "amount"
                    ? Math.round((salary * raise) / 100)
                    : Math.round((raise / salary) * 10_000) / 100;
                onChange({ mode: next, raise: converted });
              }}
            />
          </div>
          <Select
            label="Show the increase"
            value={tax}
            options={taxOptions}
            onChange={(next) => onChange({ tax: next })}
          />
          {afterTax && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <TaxYearSelect value={values.year} onChange={(next) => onChange({ year: next })} />
                <Select
                  label="Filing status"
                  value={filing}
                  options={FILING_STATUSES}
                  onChange={(next) => onChange({ filing: next })}
                />
              </div>
              <Select
                label="State"
                value={values.state}
                options={stateOptions}
                onChange={(next) => onChange({ state: next })}
              />
              <NumberInput
                label="Pre-tax 401(k) contribution"
                suffix="%"
                decimals={1}
                value={k401}
                onChange={(v) => onChange({ k401: v })}
                hint={`Percent of salary, on both salaries. Capped at the ${year} limit of ${formatCurrency(FEDERAL_BY_YEAR[year].k401Limit, { decimals: 0 })}.`}
                {...LIMITS.k401}
              />
            </>
          )}
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="New annual salary"
              value={formatCurrency(r.newSalary, { decimals: 0 })}
              detail={`${signed(r.increase, 0)} a year (${formatPercent(r.increasePercent)})`}
            />
            {t ? (
              <>
                <ResultCard
                  label="Take-home increase per month"
                  value={signed(t.takeHomePerMonth)}
                  detail={`You keep about ${formatPercent(t.keptPercent, { decimals: 0 })} of the raise`}
                />
                <ResultPanel title="How much more you'll earn">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-zinc-500">
                        <th scope="col" className="py-1 font-medium">
                          <span className="sr-only">Period</span>
                        </th>
                        <th scope="col" className="py-1 text-right font-medium">
                          Gross
                        </th>
                        <th scope="col" className="py-1 text-right font-medium">
                          Take-home
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {[
                        ["Per year", t.perYear.gross, t.perYear.takeHome],
                        ["Per month", t.perYear.gross / 12, t.takeHomePerMonth],
                        ["Per bi-weekly paycheck", t.perYear.gross / 26, t.takeHomePerPaycheck],
                      ].map(([label, gross, net]) => (
                        <tr key={label as string}>
                          <th scope="row" className="py-2 text-left font-normal text-zinc-600">
                            {label}
                          </th>
                          <td className="py-2 text-right text-zinc-700 tabular-nums">
                            {signed(gross as number)}
                          </td>
                          <td className="py-2 text-right font-semibold text-zinc-900 tabular-nums">
                            {signed(net as number)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <dl className="mt-3 space-y-1 border-t border-zinc-100 pt-3 text-xs text-zinc-600">
                    <div className="flex justify-between gap-4">
                      <dt>Extra taxes a year</dt>
                      <dd className="tabular-nums">{signed(-t.perYear.taxes)}</dd>
                    </div>
                    {t.perYear.k401 !== 0 && (
                      <div className="flex justify-between gap-4">
                        <dt>Extra 401(k) savings a year</dt>
                        <dd className="tabular-nums">{signed(-t.perYear.k401)}</dd>
                      </div>
                    )}
                  </dl>
                </ResultPanel>
              </>
            ) : (
              <ResultPanel title="How much more you'll earn">
                <dl className="divide-y divide-zinc-100 text-sm">
                  {[
                    ["Per year", r.increase],
                    ["Per month", r.perMonth],
                    ["Per bi-weekly paycheck", r.perPaycheck],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-4 py-2">
                      <dt className="text-zinc-600">{label}</dt>
                      <dd className="font-semibold text-zinc-900 tabular-nums">
                        {signed(value as number)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </ResultPanel>
            )}
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="New monthly pay"
                value={formatCurrency(r.newSalary / 12)}
                detail={`was ${formatCurrency(salary / 12)}`}
              />
              <ResultCard
                label="New bi-weekly pay"
                value={formatCurrency(r.newSalary / 26)}
                detail={`was ${formatCurrency(salary / 26)}`}
              />
            </div>
            <p className="text-xs leading-5 text-zinc-500">
              {t
                ? `Take-home uses ${year} federal${state ? ` and ${state.name}` : ""} withholding for a single job paid bi-weekly, with no local tax or health premium. "New monthly pay" above is gross.${state && t.after.stateYear !== year ? ` ${stateYearNote(state.name, year)}` : ""}`
                : afterTax
                  ? "Enter a salary and raise that leave pay above $0 to see the after-tax increase."
                  : "Amounts are before taxes and deductions."}
            </p>
          </>
        )
      }
      invalidMessage="Enter your salary and a raise within the allowed ranges to see your new pay."
    />
  );
}
