# Finance library integration

Install on Node.js 22 or newer:

```bash
npm install @clearmoneycalcs/finance@0.1.0
```

The examples use synthetic amounts and annual percentage rates. Results are educational estimates, not financial advice.

## Node.js

Save as loan.mjs and run with Node.js:

```js
import { calculateMonthlyPayment, amortizationSchedule } from "@clearmoneycalcs/finance";

const payment = calculateMonthlyPayment(1200, 0, 12);
const schedule = amortizationSchedule(1200, 0, 12);
console.log(payment); // 100
console.log(schedule.at(-1)?.balance); // 0
```

## React

In an existing React TypeScript project, a simple component can display a synthetic calculation:

```tsx
import { calculateMonthlyPayment } from "@clearmoneycalcs/finance";

export function LoanExample() {
  const payment = calculateMonthlyPayment(1200, 0, 12);
  return <output>{payment.toFixed(2)}</output>;
}
```

## Next.js

In an existing App Router project, create a server component for a fixed example:

```tsx
import { calculateMonthlyPayment } from "@clearmoneycalcs/finance";

export default function Page() {
  return <p>Example monthly payment: {calculateMonthlyPayment(1200, 0, 12)}</p>;
}
```

For interactive calculations, consider a client component and validate inputs before invoking the library. Avoid sending personal financial values in URLs, analytics or logs. The package does not itself provide a privacy guarantee for the consuming application.

## Validate inputs

Reject non-finite amounts and rates, negative balances, and invalid or excessively large durations. Set application-specific limits before allocating amortization schedules. Consult the formula source for each function's invalid-input behavior. Monetary amounts are in currency units and rates are annual percentages.

## Contribute

Report reproducible problems using synthetic inputs in the [issue tracker](https://github.com/Sksourav06/MoneyCalcly/issues). Independent tests, accessibility feedback and integration reports are welcome. Disclose any affiliation when promoting the project.

The Node.js calculation is covered by the package smoke tests. React and Next.js snippets are illustrative and have not been tested in standalone consumer applications.
