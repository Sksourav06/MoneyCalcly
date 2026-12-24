// Official sources shown in the "How we calculate" box of each calculator page (CLAUDE.md rule 4).
// Government and regulator pages only: the source of a figure the tool uses, or, for tools that
// are pure math, the official consumer page that explains the same formula. Each URL was opened
// and checked on 2026-12-24 (that the link works and is the right page; figures are checked where they are used).

export interface ToolSource {
  label: string;
  url: string;
}

export const SOURCES_CHECKED = "2026-12-24";

const S = {
  cfpbApr: {
    label: "CFPB: Loan interest rate vs. APR",
    url: "https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-loan-interest-rate-and-the-apr-en-733/",
  },
  cfpbAutoInterest: {
    label: "CFPB: Simple vs. precomputed auto loan interest",
    url: "https://www.consumerfinance.gov/ask-cfpb/whats-the-difference-between-a-simple-interest-rate-and-precomputed-interest-on-an-auto-loan-en-841/",
  },
  cfpbPrepay: {
    label: "CFPB: Can I prepay my loan without penalty?",
    url: "https://www.consumerfinance.gov/ask-cfpb/can-i-prepay-my-loan-at-any-time-without-penalty-en-843/",
  },
  cfpbMortgageAmortization: {
    label: "CFPB: How paying down a mortgage works",
    url: "https://www.consumerfinance.gov/ask-cfpb/how-does-paying-down-a-mortgage-work-en-1943/",
  },
  cfpbLoanEstimate: {
    label: "CFPB: Loan Estimate explainer",
    url: "https://www.consumerfinance.gov/owning-a-home/loan-estimate/",
  },
  cfpbDailyRate: {
    label: "CFPB: Credit card daily periodic rate",
    url: "https://www.consumerfinance.gov/ask-cfpb/what-is-a-daily-periodic-rate-on-a-credit-card-en-46/",
  },
  secCompound: {
    label: "SEC Investor.gov: Compound interest calculator",
    url: "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator",
  },
  blsCpi: { label: "U.S. BLS: Consumer Price Index", url: "https://www.bls.gov/cpi/" },
  onsCpi: {
    label: "UK ONS: CPI annual rate",
    url: "https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23",
  },
  opm2087: {
    label: "OPM: Hourly rates using the 2,087-hour divisor",
    url: "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
  },
  dolOvertime: {
    label: "U.S. Department of Labor: Overtime pay",
    url: "https://www.dol.gov/agencies/whd/overtime",
  },
  irs15t: { label: "IRS Publication 15-T", url: "https://www.irs.gov/publications/p15t" },
  irsRp2026: {
    label: "IRS Rev. Proc. 2025-32 (2026 brackets)",
    url: "https://www.irs.gov/irb/2025-45_IRB",
  },
  irsRp2027: {
    label: "IRS Rev. Proc. 2026-35 (2027 brackets)",
    url: "https://www.irs.gov/irb/2026-48_irb",
  },
  irsTc751: {
    label: "IRS Topic 751: Social Security and Medicare withholding",
    url: "https://www.irs.gov/taxtopics/tc751",
  },
  ssa2027: {
    label: "SSA: 2027 COLA fact sheet (wage base)",
    url: "https://www.ssa.gov/news/en/cola/factsheets/2027.html",
  },
  irs401k: {
    label: "IRS: 401(k) contribution limits",
    url: "https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-401k-and-profit-sharing-plan-contribution-limits",
  },
  irs401k2027: {
    label: "IRS: 2027 401(k) limit $25,500",
    url: "https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500",
  },
  studentAidStandard: {
    label: "Federal Student Aid: Standard repayment plan",
    url: "https://studentaid.gov/manage-loans/repayment/plans/standard",
  },
  studentAidRates: {
    label: "Federal Student Aid: Interest rates",
    url: "https://studentaid.gov/understand-aid/types/loans/interest-rates",
  },
  craLimits: {
    label: "CRA: RRSP, TFSA and other limits",
    url: "https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html",
  },
  craGstHst: {
    label: "CRA: GST/HST rates by province",
    url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html",
  },
  boeBankRate: {
    label: "Bank of England: Bank Rate",
    url: "https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate",
  },
  govukSdlt: {
    label: "GOV.UK: Stamp Duty Land Tax rates",
    url: "https://www.gov.uk/stamp-duty-land-tax/residential-property-rates",
  },
  govukIncomeTax: { label: "GOV.UK: Income Tax rates", url: "https://www.gov.uk/income-tax-rates" },
  govukEmployers: {
    label: "GOV.UK: Rates and thresholds for employers 2026 to 2027",
    url: "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027",
  },
  govukScottish: {
    label: "GOV.UK: Scottish Income Tax",
    url: "https://www.gov.uk/scottish-income-tax",
  },
} satisfies Record<string, ToolSource>;

export const TOOL_SOURCES: Record<string, ToolSource[]> = {
  "loan-calculator": [S.cfpbApr],
  "loan-payoff-calculator": [S.cfpbAutoInterest, S.cfpbPrepay],
  "mortgage-calculator": [S.cfpbLoanEstimate, S.cfpbMortgageAmortization],
  "car-loan-calculator": [S.cfpbAutoInterest, S.cfpbApr],
  "compound-interest-calculator": [S.secCompound],
  "savings-goal-calculator": [S.secCompound],
  "inflation-calculator": [S.blsCpi, S.onsCpi],
  "salary-to-hourly-calculator": [S.opm2087],
  "hourly-to-salary-calculator": [S.opm2087, S.dolOvertime],
  "overtime-calculator": [S.dolOvertime],
  "raise-calculator": [S.irs15t, S.irsRp2026, S.irsRp2027, S.irsTc751],
  "credit-card-payoff-calculator": [S.cfpbDailyRate],
  "debt-snowball-calculator": [S.cfpbDailyRate, S.cfpbApr],
  "personal-loan-calculator": [S.cfpbApr, S.cfpbPrepay],
  "student-loan-calculator": [S.studentAidStandard, S.studentAidRates],
  "rent-vs-buy-calculator": [S.cfpbLoanEstimate, S.cfpbMortgageAmortization],
  "401k-calculator": [S.irs401k, S.irs401k2027],
  "rrsp-calculator": [S.craLimits],
  "car-loan-calculator-canada": [S.craGstHst],
  "mortgage-payoff-calculator": [S.cfpbMortgageAmortization, S.cfpbPrepay],
  "mortgage-calculator-uk": [S.boeBankRate, S.govukSdlt],
  "first-time-buyer-mortgage-calculator-uk": [S.govukSdlt, S.boeBankRate],
  "remortgage-calculator-uk": [S.boeBankRate],
  "mortgage-overpayment-calculator-uk": [S.boeBankRate],
  "take-home-pay-calculator-uk": [S.govukIncomeTax, S.govukEmployers, S.govukScottish],
  "paycheck-calculator": [S.irs15t, S.irsRp2026, S.irsRp2027, S.irsTc751, S.ssa2027],
};

/** Federal sources also listed on each state paycheck page, after the state's own. */
export const FEDERAL_PAYCHECK_SOURCES: ToolSource[] = [
  S.irsRp2026,
  S.irsRp2027,
  S.irsTc751,
  S.ssa2027,
];
