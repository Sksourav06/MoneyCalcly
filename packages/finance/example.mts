import { calculateMonthlyPayment, amortizationSchedule } from "@clearmoneycalcs/finance";

const payment: number = calculateMonthlyPayment(1200, 0, 12);
const schedule = amortizationSchedule(1200, 0, 12);
if (payment !== 100 || schedule.at(-1)?.balance !== 0) {
  throw new Error("Unexpected loan calculation");
}
console.log("Finance ESM and TypeScript example passed");
