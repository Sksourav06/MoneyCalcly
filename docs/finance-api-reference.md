# Finance API reference

This guide covers common entry points in the finance package. For complete signatures and exported types, inspect the bundled TypeScript declarations or the formula sources in lib/formulas.

Rates are annual percentages (6 means 6%). Amounts are currency units. Validate finite inputs and cap durations before calling schedule-generating functions.

| Function                | Arguments                     | Result                       |
| ----------------------- | ----------------------------- | ---------------------------- |
| calculateMonthlyPayment | principal, annualRate, months | Monthly payment              |
| amortizationSchedule    | principal, annualRate, months | Monthly rows                 |
| yearlySummary           | schedule                      | Annual groups                |
| totalInterest           | principal, annualRate, months | Total interest               |
| calculateMortgage       | MortgageInput                 | MortgageResult or null       |
| payoffWithPayment       | balance, apr, payment         | PayoffResult or null         |
| paymentForMonths        | balance, apr, months          | TargetPayoff or null         |
| planDebtPayoff          | debts, extraPayment, strategy | DebtPlan or null             |
| compoundGrowth          | CompoundGrowthInput           | CompoundGrowthResult or null |
| requiredMonthlySaving   | SavingsGoalInput              | SavingsGoalResult or null    |
| inflationImpact         | amount, annualRate, years     | InflationResult or null      |
| compareLoanPayoff       | LoanPayoffInput               | Comparison or null           |

Loan functions may return NaN or an empty schedule on invalid inputs. Debt payoff results have a status discriminator; check it before reading successful payoff fields. Mortgage downPayment is a cash amount, not a percentage. Growth contributions occur at month end. These are educational estimates, not financial advice.

## Runnable playground

In a fresh directory with Node.js 22 or newer, install the package:

```bash
npm install @clearmoneycalcs/finance@0.1.0
```

Copy playground.mjs and scenarios.mjs from packages/finance into that directory. Run:

```bash
node playground.mjs loan 1200 0 12
node playground.mjs mortgage 150000 0 10
node playground.mjs growth 100 0 1
node scenarios.mjs
```

The term is months for loans and years for mortgage and growth. Mortgage uses a fixed 20% down payment; growth uses a fixed monthly contribution of 10. The CLI prints JSON locally and makes no network requests itself. Use synthetic values only: shell history may retain arguments.

The existing package CI runs these examples against the locally built tarball, not a newly published registry release.
