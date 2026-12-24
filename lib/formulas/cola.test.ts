import { describe, expect, it } from "vitest";
import { calculateCola, truncateToDime } from "./cola";

// Worked by hand: × 1.036, truncate to the dime, subtract Part B ($202.90 in 2026, $209.40 in
// 2027) when chosen, truncate to the dollar.

describe("calculateCola", () => {
  it("SSA's own example: $2,197.50 becomes $2,276.60", () => {
    // 2,197.50 × 1.036 = 2,276.61 → 2,276.60.
    expect(calculateCola({ benefit: 2_197.5, partB: false })!.newBenefit).toBe(2_276.6);
  });

  it("$2,000 without Medicare: $2,072 a month, $72 more", () => {
    const r = calculateCola({ benefit: 2_000, partB: false })!;
    expect(r.newBenefit).toBe(2_072);
    expect(r.checkBefore).toBe(2_000);
    expect(r.checkAfter).toBe(2_072);
    expect(r.checkIncrease).toBe(72);
    expect(r.yearlyIncrease).toBe(864);
  });

  it("$2,000 with Part B: the check rises $65, not $72", () => {
    // 2026: 2,000 − 202.90 = 1,797.10 → $1,797. 2027: 2,072 − 209.40 = 1,862.60 → $1,862.
    const r = calculateCola({ benefit: 2_000, partB: true })!;
    expect(r.checkBefore).toBe(1_797);
    expect(r.checkAfter).toBe(1_862);
    expect(r.checkIncrease).toBe(65);
    expect(r.yearlyIncrease).toBe(780);
  });

  it("$1,500 with Part B", () => {
    // 1,500 × 1.036 = 1,554.00; 2026 check 1,297.10 → 1,297; 2027 1,344.60 → 1,344.
    const r = calculateCola({ benefit: 1_500, partB: true })!;
    expect(r.newBenefit).toBe(1_554);
    expect(r.checkBefore).toBe(1_297);
    expect(r.checkAfter).toBe(1_344);
    expect(r.checkIncrease).toBe(47);
  });

  it("truncates rather than rounds", () => {
    // 2,095 × 1.036 = 2,170.42 → 2,170.40.
    expect(calculateCola({ benefit: 2_095, partB: false })!.newBenefit).toBe(2_170.4);
    expect(truncateToDime(1_234.5699)).toBe(1_234.5);
    expect(truncateToDime(2_276.6)).toBe(2_276.6);
  });

  it("a benefit smaller than the premium leaves a $0 check", () => {
    const r = calculateCola({ benefit: 150, partB: true })!;
    expect(r.checkBefore).toBe(0);
    expect(r.checkAfter).toBe(0);
  });

  it("rejects invalid input", () => {
    expect(calculateCola({ benefit: 0, partB: false })).toBeNull();
    expect(calculateCola({ benefit: -5, partB: false })).toBeNull();
    expect(calculateCola({ benefit: NaN, partB: true })).toBeNull();
    expect(calculateCola({ benefit: 25_000, partB: false })).toBeNull();
  });
});
