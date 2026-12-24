import { describe, expect, it } from "vitest";
import { getUsState } from "@/lib/data/us-states";
import { calculateRaiseAfterTax, type RaiseAfterTaxInput } from "./raiseAfterTax";

// Expected values worked by hand from the 2026 tables in lib/data/us-federal-tax.ts:
// single standard deduction $16,100; 10% to $12,400, 12% to $50,400, 22% above; FICA 7.65%.

function run(input: Partial<RaiseAfterTaxInput> = {}) {
  const r = calculateRaiseAfterTax({
    currentSalary: 60_000,
    value: 10_000,
    mode: "amount",
    filing: "single",
    state: null,
    k401Percent: 0,
    ...input,
  });
  if (!r) throw new Error("expected a result");
  return r;
}

describe("calculateRaiseAfterTax", () => {
  it("$60,000 to $70,000, single, federal only", () => {
    const r = run();
    // Federal: $5,020 on $43,900 taxable before, $6,570 on $53,900 after (+$1,550).
    // FICA: 7.65% × $10,000 = $765.
    expect(r.perYear).toEqual({ gross: 10_000, taxes: 2_315, k401: 0, takeHome: 7_685 });
    expect(r.takeHomePerMonth).toBe(640.42);
    expect(r.takeHomePerPaycheck).toBe(295.58);
    expect(r.keptPercent).toBeCloseTo(76.85, 10);
  });

  it("a percent raise gives the same result as the same dollar raise", () => {
    expect(run({ value: 10_000 / 600, mode: "percent" }).perYear.takeHome).toBeCloseTo(7_685, 2);
  });

  it("a 5% pre-tax 401(k) lowers income tax but saves 5% of the raise", () => {
    const r = run({ k401Percent: 5 });
    // Federal: $4,660 on $40,900 before, $5,800 on $50,400 after (+$1,140); FICA still $765.
    expect(r.perYear).toEqual({ gross: 10_000, taxes: 1_905, k401: 500, takeHome: 7_595 });
  });

  it("Texas has no state income tax, so it matches federal only", () => {
    expect(run({ state: getUsState("texas")! }).perYear).toEqual(run().perYear);
  });

  it("Pennsylvania adds its flat 3.07% income tax and 0.07% UC tax", () => {
    const r = run({ state: getUsState("pennsylvania")! });
    // $307 income tax + $7 unemployment on the extra $10,000.
    expect(r.perYear.taxes).toBe(2_315 + 314);
    expect(r.perYear.takeHome).toBe(7_685 - 314);
  });

  it("a pay cut lowers take-home pay, and no raise changes nothing", () => {
    expect(run({ value: -10_000 }).perYear.takeHome).toBeLessThan(0);
    const none = run({ value: 0 });
    expect(none.perYear).toEqual({ gross: 0, taxes: 0, k401: 0, takeHome: 0 });
    expect(none.keptPercent).toBe(0);
  });

  it("$20,000 raise from $75,000 stays in the 22% bracket (guide example)", () => {
    // Taxable $58,900 → $78,900, all at 22%; plus 7.65% FICA: $20,000 × 70.35% = $14,070.
    const r = run({ currentSalary: 75_000, value: 20_000 });
    expect(r.perYear.takeHome).toBe(14_070);
    expect(r.takeHomePerMonth).toBe(1_172.5);
  });

  it("2027: $60,000 → $70,000 crosses the 22% bracket at $52,025 taxable", () => {
    // Taxable $43,400 → $53,400: 12% × $8,625 + 22% × $1,375 = $1,337.50, plus 7.65% FICA $765.
    const r = run({ year: 2027 });
    expect(r.perYear.taxes).toBe(2_102.5);
    expect(r.perYear.takeHome).toBe(7_897.5);
    expect(r.after.year).toBe(2027);
  });

  it("2027 with a state on 2026 figures reports the state year", () => {
    const r = run({ year: 2027, state: getUsState("georgia")! });
    expect(r.after.stateYear).toBe(2026);
  });

  it("returns null for invalid input", () => {
    expect(calculateRaiseAfterTax({ ...base(), currentSalary: 0 })).toBeNull();
    expect(calculateRaiseAfterTax({ ...base(), value: NaN })).toBeNull();
    expect(calculateRaiseAfterTax({ ...base(), value: -60_000 })).toBeNull();
    expect(calculateRaiseAfterTax({ ...base(), k401Percent: 101 })).toBeNull();
  });
});

function base(): RaiseAfterTaxInput {
  return {
    currentSalary: 60_000,
    value: 10_000,
    mode: "amount",
    filing: "single",
    state: null,
    k401Percent: 0,
  };
}
