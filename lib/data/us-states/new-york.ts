import type { ScheduleRow, UsState } from "./types";

// New York 2026 (CLAUDE.md rule 4). Income tax: NYS-50-T-NYS (1/26) Method II exact calculation,
// annual tax rate schedules, Table A deduction allowance with 0 exemptions, and Method III for top
// incomes. New York City: NYS-50-T-NYC (1/26). Yonkers: NYS-50-T-Y (1/26), resident tax = 16.75% of
// the New York State amount. PFL: paidfamilyleave.ny.gov/2026 and the DFS 2026 rate decision.
// Disability (DBL): Workers' Compensation Board, employer disability benefits page.
// Last checked: 2026-11-02.

const SHARED_LOW_ROWS: ScheduleRow[] = [
  { over: 0, rate: 0.039, base: 0 },
  { over: 8_500, rate: 0.044, base: 332 },
  { over: 11_700, rate: 0.0515, base: 472 },
  { over: 13_900, rate: 0.054, base: 586 },
  { over: 80_650, rate: 0.059, base: 4_190 },
];

const SINGLE: ScheduleRow[] = [
  ...SHARED_LOW_ROWS,
  { over: 96_800, rate: 0.0703, base: 5_143 },
  { over: 107_650, rate: 0.0753, base: 5_906 },
  { over: 157_650, rate: 0.064, base: 9_673 },
  { over: 215_400, rate: 0.1144, base: 13_369 },
  { over: 265_400, rate: 0.0735, base: 19_091 },
];

const MARRIED: ScheduleRow[] = [
  ...SHARED_LOW_ROWS,
  { over: 96_800, rate: 0.0657, base: 5_143 },
  { over: 107_650, rate: 0.0707, base: 5_855 },
  { over: 157_650, rate: 0.0801, base: 9_388 },
  { over: 211_550, rate: 0.064, base: 13_708 },
  { over: 323_200, rate: 0.1349, base: 20_854 },
  { over: 373_200, rate: 0.0735, base: 27_600 },
  { over: 1_077_550, rate: 0.0765, base: 79_369 },
];

// 2027: NYS-50-T-NYS (1/27), Method II annual schedules (rates cut under Chapter 59 of the Laws of
// 2025, Part A); Table A allowances and Method III unchanged. NYC (1/27) is the same as 2026.
// Yonkers (NYS-50-T-Y, revised 1/27): resident tax is still 16.75% of the NYS amount, so it follows
// the lower 2027 NYS rates (the "yonkers" local tax applies its rate to the chosen year's state tax);
// only the 0.50% nonresident earnings tax is unchanged. PFL: paidfamilyleave.ny.gov/2027, 0.452% up
// to $451.81. Checked 2026-12-24; Yonkers re-checked 2026-12-25.
const LOW_ROWS_2027: ScheduleRow[] = [
  { over: 0, rate: 0.038, base: 0 },
  { over: 8_500, rate: 0.043, base: 323 },
  { over: 11_700, rate: 0.0505, base: 461 },
  { over: 13_900, rate: 0.053, base: 572 },
  { over: 80_650, rate: 0.058, base: 4_109 },
];

const SINGLE_2027: ScheduleRow[] = [
  ...LOW_ROWS_2027,
  { over: 96_800, rate: 0.0694, base: 5_046 },
  { over: 107_650, rate: 0.0744, base: 5_799 },
  { over: 157_650, rate: 0.063, base: 9_517 },
  { over: 215_400, rate: 0.1187, base: 13_155 },
  { over: 265_400, rate: 0.0735, base: 19_091 },
];

const MARRIED_2027: ScheduleRow[] = [
  ...LOW_ROWS_2027,
  { over: 96_800, rate: 0.0647, base: 5_046 },
  { over: 107_650, rate: 0.0697, base: 5_748 },
  { over: 157_650, rate: 0.0792, base: 9_231 },
  { over: 211_550, rate: 0.063, base: 13_497 },
  { over: 323_200, rate: 0.1414, base: 20_531 },
  { over: 373_200, rate: 0.0735, base: 27_599 },
  { over: 1_077_550, rate: 0.0765, base: 79_369 },
];

const TOP_RATES = [
  { from: 0, rate: 0.1045 },
  { from: 5_000_000, rate: 0.111 },
  { from: 25_000_000, rate: 0.117 },
];

export const newYork: UsState = {
  slug: "new-york",
  name: "New York",
  abbr: "NY",
  incomeTax: {
    // New York withholding has single and married tables; head of household uses single.
    schedule: { single: SINGLE, married: MARRIED, head: SINGLE },
    deduction: { single: 7_400, married: 7_950, head: 7_400 },
    topIncome: {
      single: { threshold: 1_077_550, rates: TOP_RATES },
      married: { threshold: 2_155_350, rates: TOP_RATES },
      head: { threshold: 1_077_550, rates: TOP_RATES },
    },
    excludes401k: true,
    excludesHealth: true,
  },
  payrollTaxes: [
    // 0.5% of wages, no more than 60 cents a week: 52 × $0.60 = $31.20 a year.
    { label: "NY disability (SDI)", rate: 0.005, annualCap: 31.2, base: "gross" },
    { label: "NY Paid Family Leave", rate: 0.00432, annualCap: 411.91, base: "gross" },
  ],
  rules2027: {
    incomeTax: {
      schedule: { single: SINGLE_2027, married: MARRIED_2027, head: SINGLE_2027 },
      deduction: { single: 7_400, married: 7_950, head: 7_400 },
      topIncome: {
        single: { threshold: 1_077_550, rates: TOP_RATES },
        married: { threshold: 2_155_350, rates: TOP_RATES },
        head: { threshold: 1_077_550, rates: TOP_RATES },
      },
      excludes401k: true,
      excludesHealth: true,
    },
    payrollTaxes: [
      { label: "NY disability (SDI)", rate: 0.005, annualCap: 31.2, base: "gross" },
      { label: "NY Paid Family Leave", rate: 0.00452, annualCap: 451.81, base: "gross" },
    ],
    notes: [
      "New York income tax uses the 2027 NYS-50-T exact calculation method with 0 dependent exemptions; head of household uses the single table, as New York withholding does. The 2027 rates are lower than 2026 in the lower brackets.",
      "Disability insurance is 0.5% of wages up to $0.60 a week. Paid Family Leave is 0.452% of gross wages up to $451.81 a year in 2027. Some employers pay the disability share themselves.",
      "Yonkers resident tax is withheld at 16.75% of the 2027 New York State amount (revised NYS-50-T-Y, 1/27), so it falls with the state rates. The 0.50% earnings tax for nonresidents who work in Yonkers is unchanged and not included.",
    ],
    sources: [
      {
        label: "NYS-50-T-NYS (1/27): New York State withholding tables",
        url: "https://www.tax.ny.gov/forms/publications/wt/nys50-t-nys.htm",
      },
      {
        label: "NYS-50-T-NYC (1/27): New York City withholding tables",
        url: "https://www.tax.ny.gov/forms/publications/wt/nys50-t-nyc.htm",
      },
      {
        label: "NYS-50-T-Y (1/27): Yonkers withholding tables",
        url: "https://www.tax.ny.gov/forms/publications/wt/nys50-t-y.htm",
      },
      { label: "NY Paid Family Leave: 2027 updates", url: "https://paidfamilyleave.ny.gov/2027" },
    ],
    lastChecked: "2026-12-25",
  },
  localTaxes: [
    {
      id: "nyc",
      label: "New York City resident",
      kind: "schedule",
      schedule: [
        { over: 0, rate: 0.0205, base: 0 },
        { over: 8_000, rate: 0.028, base: 164 },
        { over: 8_700, rate: 0.0325, base: 184 },
        { over: 15_000, rate: 0.0395, base: 388 },
        { over: 25_000, rate: 0.0415, base: 783 },
        { over: 60_000, rate: 0.0425, base: 2_236 },
      ],
      deduction: { single: 5_000, married: 5_500, head: 5_000 },
    },
    { id: "yonkers", label: "Yonkers resident", kind: "surcharge", rate: 0.1675 },
  ],
  vehicleTax: {
    // NY Publication 838 (A Guide to Sales Tax for Automobile Dealers): trade-in credit may be
    // deducted if the dealer intends to resell it; manufacturer rebates reimbursed to the dealer
    // are not deducted. Publication 718: combined rates 7% to 8 7/8% (New York City: 4% state +
    // 4.5% city + 0.375% MCTD).
    system: "sales-tax",
    stateRate: 4,
    local: {
      kind: "rate",
      label: "Local sales tax",
      defaultRate: 4.875,
      maxRate: 4.875,
      hint: "City/county (and MCTD) rate. New York City: 4.875% (8.875% in total)",
    },
    tradeIn: "deducted",
    rebates: "taxable",
    notes: [
      "New York taxes the price minus your trade-in, at 4% plus your local rate.",
      "Manufacturer rebates are taxed; a rebate the dealer funds itself is deducted.",
      "DMV registration, title and plate fees are extra and not included.",
    ],
    sources: [
      {
        label: "NY Publication 838: A Guide to Sales Tax for Automobile Dealers (PDF)",
        url: "https://www.tax.ny.gov/pdf/publications/sales/pub838.pdf",
      },
      {
        label: "NY Publication 718: Sales and Use Tax Rates by Jurisdiction (PDF)",
        url: "https://www.tax.ny.gov/pdf/publications/sales/pub718.pdf",
      },
    ],
    // Verified Nov 2026.
    verified: "2026-11-03",
    todo: ["DMV registration, title and plate fee amounts"],
  },
  notes: [
    "New York income tax uses the 2026 NYS-50-T exact calculation method with 0 dependent exemptions; head of household uses the single table, as New York withholding does.",
    "Disability insurance is 0.5% of wages up to $0.60 a week. Paid Family Leave is 0.432% of gross wages up to $411.91 a year. Some employers pay the disability share themselves.",
  ],
  sources: [
    {
      label: "NYS-50-T-NYS (1/26): New York State withholding tables (PDF)",
      url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_nys.pdf",
    },
    {
      label: "NYS-50-T-NYC (1/26): New York City withholding tables (PDF)",
      url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_nyc.pdf",
    },
    {
      label: "NYS-50-T-Y (1/26): Yonkers withholding tables (PDF)",
      url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_y.pdf",
    },
    { label: "NY Paid Family Leave: 2026 updates", url: "https://paidfamilyleave.ny.gov/2026" },
    {
      label: "NY DFS: 2026 Paid Family Leave rate decision",
      url: "https://www.dfs.ny.gov/apps-and-licensing/health-insurers/pfl-rate-decision-2026-page",
    },
    {
      label: "NY Workers' Compensation Board: disability benefits for employers",
      url: "https://www.wcb.ny.gov/content/main/DisabilityBenefits/employer-disability-benefits.jsp",
    },
  ],
  lastChecked: "2026-11-02",
};
