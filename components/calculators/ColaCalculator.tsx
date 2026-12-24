"use client";

import { useState } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import { COLA_2027, PART_B_PREMIUM } from "@/lib/data/us-social-security";
import { calculateCola, COLA_MAX_BENEFIT } from "@/lib/formulas/cola";
import { formatCurrency } from "@/lib/utils/format";

// 2027 COLA calculator for the Social Security COLA guide. Inputs stay in the component (not the
// URL), like the 2027 federal tax comparison.

const partBOptions = [
  { value: "no", label: "No" },
  {
    value: "yes",
    label: `Yes, standard premium (${formatCurrency(PART_B_PREMIUM[2027])} in 2027)`,
  },
] as const;

const money = (n: number, decimals = 2) => formatCurrency(n, { decimals });

export function ColaCalculator() {
  const [benefit, setBenefit] = useState(2_000);
  const [partB, setPartB] = useState<"no" | "yes">("no");
  const r = calculateCola({ benefit, partB: partB === "yes" });

  return (
    <div className="my-6 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberInput
          label="Current monthly benefit (2026)"
          prefix="$"
          min={0}
          max={COLA_MAX_BENEFIT}
          decimals={2}
          value={benefit}
          onChange={setBenefit}
          hint={`Before Medicare deductions. If you only know your deposit, add ${money(PART_B_PREMIUM[2026])} for Part B.`}
        />
        <Select
          label="Medicare Part B taken from your check?"
          options={partBOptions}
          value={partB}
          onChange={setPartB}
        />
      </div>
      <div aria-live="polite">
        {r ? (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-accent-soft px-3 py-2">
                <p className="text-sm text-zinc-700">
                  {partB === "yes" ? "2027 check after Part B" : "2027 monthly benefit"}
                </p>
                <p className="text-2xl font-semibold text-accent-strong">
                  {money(r.checkAfter, 0)}
                </p>
                <p className="text-sm text-zinc-600">
                  {r.checkIncrease >= 0 ? "+" : "−"}
                  {money(Math.abs(r.checkIncrease), 0)} a month, {r.yearlyIncrease >= 0 ? "+" : "−"}
                  {money(Math.abs(r.yearlyIncrease), 0)} over 2027
                </p>
              </div>
              <div className="rounded-xl bg-zinc-50 px-3 py-2 text-sm leading-6 text-zinc-700">
                <p>
                  Benefit before Medicare: {money(benefit)} → <strong>{money(r.newBenefit)}</strong>{" "}
                  (+{money(r.benefitIncrease)}, {(COLA_2027 * 100).toFixed(1)}%)
                </p>
                {partB === "yes" && (
                  <p>
                    Part B premium: {money(r.premiumBefore)} → {money(r.premiumAfter)}; check{" "}
                    {money(r.checkBefore, 0)} → {money(r.checkAfter, 0)}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-zinc-500">
              Estimate. SSA rounds the new benefit down to the dime and your payment down to the
              dollar, and applies the COLA to your primary insurance amount, so your notice can
              differ by about $1. Higher incomes pay a larger Part B premium (IRMAA), and other
              deductions such as Part D or tax withholding aren&apos;t included.
            </p>
          </>
        ) : (
          <p className="mt-4 text-sm text-zinc-700">
            Enter a monthly benefit from $1 to {money(COLA_MAX_BENEFIT, 0)}.
          </p>
        )}
      </div>
    </div>
  );
}
