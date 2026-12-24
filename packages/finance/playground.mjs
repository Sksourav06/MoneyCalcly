import assert from "node:assert/strict";
import {
  calculateMonthlyPayment,
  calculateMortgage,
  compoundGrowth,
} from "@clearmoneycalcs/finance";

const [mode = "loan", amount = "12000", rate = "0", term = "12"] = process.argv.slice(2);
const values = [amount, rate, term].map(Number);
const [principal, annualRate, duration] = values;
if (
  !["loan", "mortgage", "growth"].includes(mode) ||
  [amount, rate, term].some((value) => value.trim() === "") ||
  !values.every(Number.isFinite) ||
  principal < 1 ||
  principal > 10000000 ||
  annualRate < 0 ||
  annualRate > 50 ||
  !Number.isInteger(duration) ||
  duration < 1 ||
  duration > (mode === "loan" ? 600 : 50)
) {
  throw new Error("Usage: node playground.mjs loan|mortgage|growth amount rate term");
}

let result;
if (mode === "loan") {
  result = { monthlyPayment: calculateMonthlyPayment(principal, annualRate, duration) };
} else if (mode === "mortgage") {
  result = calculateMortgage({
    homePrice: principal,
    downPayment: principal * 0.2,
    annualRate,
    years: duration,
  });
} else {
  result = compoundGrowth({
    principal,
    monthlyContribution: 10,
    annualRate,
    years: duration,
    compounding: "monthly",
  });
}
assert.ok(result);
console.log(JSON.stringify(result, null, 2));
