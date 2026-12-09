import assert from "node:assert/strict";
import {
  amortizationSchedule,
  calculateMortgage,
  compoundGrowth,
} from "@clearmoneycalcs/finance";

const loan = amortizationSchedule(1200, 0, 12);
assert.equal(loan.length, 12);
assert.equal(loan.at(-1).balance, 0);
assert.equal(loan.reduce((sum, row) => sum + row.payment, 0), 1200);

const mortgage = calculateMortgage({
  homePrice: 150000,
  downPayment: 30000,
  annualRate: 0,
  years: 10,
  propertyTaxYear: 1200,
});
assert.equal(mortgage?.principalAndInterest, 1000);
assert.equal(mortgage?.totalMonthly, 1100);

const growth = compoundGrowth({
  principal: 100,
  monthlyContribution: 10,
  annualRate: 0,
  years: 1,
  compounding: "monthly",
});
assert.equal(growth?.finalBalance, 220);
console.log("Loan, mortgage and growth integration scenarios passed.");
