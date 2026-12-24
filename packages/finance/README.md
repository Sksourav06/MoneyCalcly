# @clearmoneycalcs/finance

A dependency-free calculation library built from ClearMoney Calcs' existing TypeScript formulas.

Install the public package on Node.js 22 or newer:

```bash
npm install @clearmoneycalcs/finance
```

[View on npm](https://www.npmjs.com/package/@clearmoneycalcs/finance).

## CommonJS example

```js
const { calculateMonthlyPayment, payoffWithPayment } = require("@clearmoneycalcs/finance");

calculateMonthlyPayment(1200, 0, 12); // 100
payoffWithPayment(1000, 12, 510); // two payments, 15 interest
```

## ESM and TypeScript example

```ts
import { calculateMonthlyPayment, amortizationSchedule } from "@clearmoneycalcs/finance";

const payment = calculateMonthlyPayment(1200, 0, 12);
const schedule = amortizationSchedule(1200, 0, 12);
console.log(payment, schedule.at(-1)?.balance); // 100, 0
```

Exports include fixed-rate loan payments and schedules, mortgage estimates, loan payoff comparisons, credit card payoff, debt plans, compound growth and savings goals. TypeScript declarations are included. Rates are annual percentages (6 means 6%); monetary values are in currency units, not cents. Loan schedules round monthly interest to cents; growth projections retain floating-point precision. Mortgage PMI assumptions are US-specific. Results are educational estimates, not financial advice. Invalid inputs may return null, NaN or an empty schedule depending on the function. Validate inputs and bound durations and amounts before accepting untrusted data.

## Integration guides

See the [Node.js, React and Next.js integration guide](https://github.com/Sksourav06/MoneyCalcly/blob/master/docs/finance-integration.md) for examples, input validation and privacy considerations.

See the [API reference and runnable CLI playground](https://github.com/Sksourav06/MoneyCalcly/blob/master/docs/finance-api-reference.md) for additional examples.

## Build

From the repository root, run `npm ci` then `node scripts/build-finance-package.mjs`. The script prints the temporary tarball path and tests the installed package. No website source is modified.

MIT license; see the repository contribution guidelines.
