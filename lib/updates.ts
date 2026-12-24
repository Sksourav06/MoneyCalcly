// Public change log shown on /updates (newest first) and in short on the home page. Add an entry
// whenever a calculator, its data or a guide changes in a way readers would notice. Dates match
// the day the change went live.

export interface SiteUpdate {
  /** ISO date. */
  date: string;
  title: string;
  /** One or two plain-English sentences. */
  summary: string;
  /** Pages to link, as [label, path]. */
  links?: [string, string][];
}

export const UPDATES: SiteUpdate[] = [
  {
    date: "2026-12-24",
    title: "Paycheck and raise calculators now cover the 2027 tax year",
    summary:
      "Choose 2026 or 2027 in the paycheck and raise calculators. 2027 uses the IRS's new brackets and standard deduction, the $192,300 Social Security wage base and the $25,500 401(k) limit, plus 2027 withholding for California, Illinois, New York and Pennsylvania. States that haven't published 2027 tables yet keep their 2026 figures, and the result says so.",
    links: [
      ["Paycheck calculator", "/salary/paycheck-calculator"],
      ["Raise calculator", "/salary/raise-calculator"],
    ],
  },
  {
    date: "2026-12-24",
    title: "See a raise after taxes",
    summary:
      "The raise calculator can now show the increase in take-home pay as well as before tax, using federal tax, Social Security, Medicare and your state's withholding, with tables for common raises.",
    links: [["Raise calculator", "/salary/raise-calculator"]],
  },
  {
    date: "2026-12-24",
    title: "2027 Social Security COLA calculator",
    summary:
      "Enter your monthly benefit to see your 2027 check after the 3.6% COLA, with or without the $209.40 Medicare Part B premium, rounded the way the SSA does it.",
    links: [["2027 COLA calculator", "/guides/social-security-cola-2027"]],
  },
  {
    date: "2026-12-24",
    title: "Optional credit link in the embed code",
    summary:
      'When you embed one of our calculators on your site, the code can now include a small "Calculator by ClearMoney Calcs" link (nofollow). It\'s optional: untick it before copying the code.',
    links: [["Raise calculator (Embed this calculator)", "/salary/raise-calculator"]],
  },
  {
    date: "2026-11-17",
    title: "Three guides to 2027's new tax and retirement figures",
    summary:
      "The IRS's 2027 tax brackets and standard deduction, the new 401(k) and IRA limits, and what the 3.6% Social Security COLA means, each from the official announcements with worked examples.",
    links: [
      ["2027 tax brackets", "/guides/2027-tax-brackets"],
      ["2027 401(k) and IRA limits", "/guides/2027-401k-ira-contribution-limits"],
      ["Social Security COLA 2027", "/guides/social-security-cola-2027"],
    ],
  },
  {
    date: "2026-11-17",
    title: "Site updates page and editorial process",
    summary:
      "Added this page so you can see what changed and when, and expanded the About page with how we research, test and update each calculator.",
    links: [["About us", "/about"]],
  },
  {
    date: "2026-11-16",
    title: "Canada's October inflation rate",
    summary:
      "The latest inflation figures now include Statistics Canada's October 2026 release. These figures update automatically when the BLS, ONS and Statistics Canada publish a new month.",
    links: [["Inflation calculator", "/savings/inflation-calculator"]],
  },
  {
    date: "2026-11-15",
    title: "New mortgage payoff calculator and two mortgage guides",
    summary:
      "See your payoff date and interest saved with extra payments, or the extra needed to pay off by a target. The mortgage calculator now answers payments with taxes and insurance, total interest and how much a monthly budget can borrow.",
    links: [
      ["Mortgage payoff calculator", "/mortgage/mortgage-payoff-calculator"],
      [
        "How much interest will I pay on a mortgage?",
        "/guides/how-much-interest-will-i-pay-on-a-mortgage",
      ],
      ["How to pay off your mortgage early", "/guides/how-to-pay-off-mortgage-early"],
    ],
  },
  {
    date: "2026-11-08",
    title: "Guides section, category guidance and related calculators",
    summary:
      'Launched long-form guides with worked examples and sources, added "Which calculator should I use?" guidance and FAQs to every category page, and linked six related calculators from each tool.',
    links: [["Guides", "/guides"]],
  },
  {
    date: "2026-11-04",
    title: "UK remortgage and mortgage overpayment calculators",
    summary:
      "Compare your current mortgage with a new deal, including fees and early repayment charges, and see how much overpaying saves. The UK mortgage calculator gained a payments table and step-by-step formula.",
    links: [
      ["Remortgage calculator", "/mortgage/remortgage-calculator-uk"],
      ["Mortgage overpayment calculator", "/mortgage/mortgage-overpayment-calculator-uk"],
    ],
  },
  {
    date: "2026-11-03",
    title: "Car loan calculators for 8 US states and a UK first-time buyer calculator",
    summary:
      "Each state page applies that state's own vehicle tax rules, such as trade-in credits and Georgia's TAVT, with official sources. Also added a first-time buyer calculator with Stamp Duty relief and the latest official inflation rates.",
    links: [
      ["Car loan calculator by state", "/loans/car-loan-calculator"],
      ["First-time buyer calculator", "/mortgage/first-time-buyer-mortgage-calculator-uk"],
    ],
  },
  {
    date: "2026-11-02",
    title: "US paycheck calculator with 8 state pages",
    summary:
      "Estimate take-home pay after 2026 federal tax, Social Security, Medicare and state taxes for California, Texas, Florida, New York, Pennsylvania, Illinois, Ohio and Georgia.",
    links: [["Paycheck calculator", "/salary/paycheck-calculator"]],
  },
  {
    date: "2026-11-01",
    title: "ClearMoney Calcs launches",
    summary:
      "The first calculators went live: loans, car loans, mortgages, savings, salary conversions, debt payoff and country tools for the UK and Canada, each with a guide and worked example.",
  },
];

/** Date of the most recent update. */
export const LAST_SITE_UPDATE = UPDATES[0].date;
