// 2027 Social Security COLA: new monthly benefit and the check after the Medicare Part B premium.
// Pure functions, no formatting. Rounding follows SSA's "Application of COLA to a Retirement
// Benefit" (lib/data/us-social-security.ts): the increased amount is truncated to the next lower
// dime, any Part B premium is subtracted, and the payment is truncated to the next lower dollar.
//
// SSA applies the COLA to your primary insurance amount (PIA) before any early or delayed
// retirement factor, so starting from the benefit itself can differ from your notice by about $1.

import { COLA_2027, PART_B_PREMIUM } from "@/lib/data/us-social-security";

export interface ColaInput {
  /** Current (2026) monthly benefit before any Medicare deduction. */
  benefit: number;
  /** Subtract the standard Part B premium from both years' checks. */
  partB: boolean;
}

export interface ColaResult {
  /** 2027 monthly benefit before Medicare, truncated to the dime. */
  newBenefit: number;
  /** newBenefit − benefit. */
  benefitIncrease: number;
  /** Monthly payment in 2026 and 2027: benefit minus Part B (if chosen), truncated to the dollar. */
  checkBefore: number;
  checkAfter: number;
  /** Change in the monthly payment, and over 12 months. */
  checkIncrease: number;
  yearlyIncrease: number;
  /** Part B premiums used (0 when partB is false). */
  premiumBefore: number;
  premiumAfter: number;
}

export const COLA_MAX_BENEFIT = 20_000;

/** Truncates to the next lower dime, guarding against float error (2276.6 must stay 2276.6). */
export function truncateToDime(n: number): number {
  return Math.floor(Math.round(n * 1000) / 100) / 10;
}

const payment = (amount: number) => Math.max(0, Math.floor(Math.round(amount * 100) / 100));

export function calculateCola({ benefit, partB }: ColaInput): ColaResult | null {
  if (!Number.isFinite(benefit) || benefit <= 0 || benefit > COLA_MAX_BENEFIT) return null;
  const newBenefit = truncateToDime(benefit * (1 + COLA_2027));
  const premiumBefore = partB ? PART_B_PREMIUM[2026] : 0;
  const premiumAfter = partB ? PART_B_PREMIUM[2027] : 0;
  const checkBefore = payment(benefit - premiumBefore);
  const checkAfter = payment(newBenefit - premiumAfter);
  const checkIncrease = checkAfter - checkBefore;
  return {
    newBenefit,
    benefitIncrease: Math.round((newBenefit - benefit) * 100) / 100,
    checkBefore,
    checkAfter,
    checkIncrease,
    yearlyIncrease: checkIncrease * 12,
    premiumBefore,
    premiumAfter,
  };
}
