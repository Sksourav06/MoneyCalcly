// Tool slugs that have a calculator. Server-safe: pages check this list, then render
// <ToolCalculator slug=… /> (ToolCalculator.tsx), which loads only that calculator's code.
export const CALCULATOR_SLUGS = [
  "loan-calculator",
  "loan-payoff-calculator",
  "mortgage-calculator",
  "car-loan-calculator",
  "compound-interest-calculator",
  "savings-goal-calculator",
  "inflation-calculator",
  "salary-to-hourly-calculator",
  "hourly-to-salary-calculator",
  "overtime-calculator",
  "raise-calculator",
  "credit-card-payoff-calculator",
  "debt-snowball-calculator",
  "personal-loan-calculator",
  "student-loan-calculator",
  "rent-vs-buy-calculator",
  "401k-calculator",
  "rrsp-calculator",
  "car-loan-calculator-canada",
  "mortgage-calculator-uk",
  "take-home-pay-calculator-uk",
  "paycheck-calculator",
  "first-time-buyer-mortgage-calculator-uk",
  "remortgage-calculator-uk",
  "mortgage-overpayment-calculator-uk",
  "mortgage-payoff-calculator",
] as const;

export type CalculatorSlug = (typeof CALCULATOR_SLUGS)[number];

export function hasCalculator(slug: string): slug is CalculatorSlug {
  return (CALCULATOR_SLUGS as readonly string[]).includes(slug);
}
