const h = 'https://www.hdfcfund.com';
const f = 'https://files.hdfcfund.com/s3fs-public';
const a = 'https://www.amfiindia.com';
const scheme = (slug, plan) => h + '/explore/mutual-funds/' + slug + '/' + plan;
const sources = {
  ld: ['HDFC Large Cap Fund, Direct', scheme('hdfc-large-cap-fund','direct'), 'TER, benchmark, exit load, minimum SIP'],
  lr: ['HDFC Large Cap Fund, Regular', scheme('hdfc-large-cap-fund','regular'), 'Regular TER'],
  fd: ['HDFC Flexi Cap Fund, Direct', scheme('hdfc-flexi-cap-fund','direct'), 'TER, benchmark, exit load, minimum SIP'],
  fr: ['HDFC Flexi Cap Fund, Regular', scheme('hdfc-flexi-cap-fund','regular'), 'Regular TER'],
  ed: ['HDFC ELSS Tax Saver Fund, Direct', scheme('hdfc-elss-tax-saver-fund','direct'), 'TER, benchmark, SIP, lock-in, exit load and Riskometer'],
  er: ['HDFC ELSS Tax Saver Fund, Regular', scheme('hdfc-elss-tax-saver-fund','regular'), 'Regular TER'],
  lf: ['HDFC Large Cap Fund, November fund facts', f + '/Others/2026-11/Fund%20Facts%20-%20HDFC%20Large%20Cap%20Fund.pdf?VersionId=7K6xqRQTU5GR667hUSvgZgQjQQK8o_vY#page=2', 'Riskometer and Large Cap factsheet'],
  ff: ['HDFC Flexi Cap Fund, November fund facts', f + '/Others/2026-11/Fund%20Facts%20-%20HDFC%20Flexi%20Cap%20Fund.pdf?VersionId=PRITE6YNNo.dx6_J__KRxu3Ol9zgm_Ws#page=3', 'Riskometer and Flexi Cap factsheet'],
  index: ['HDFC Mutual Fund factsheets', h + '/mutual-funds/factsheets', 'Official factsheet index'],
  ter: ['HDFC Mutual Fund TER reports', h + '/statutory-disclosure/total-expense-ratio-of-mutual-fund-schemes/reports', 'Current TER disclosure reports'],
  changes: ['HDFC Mutual Fund TER notices', h + '/statutory-disclosure/total-expense-ratio-of-mutual-fund-schemes/notices', 'Expense-change notices'],
  statements: ['HDFC Mutual Fund Request Statement', h + '/services/additional-info/request-statement', 'Capital-gains and account statement routes'],
  cas: ['AMFI Consolidated Account Statement', a + '/online-center/download-cas', 'Electronic CAS process'],
  plans: ['AMFI Direct Plan explainer', a + '/investor/knowledge-center-info?zoneName=DirectPlan', 'Direct and Regular plan education'],
  fees: ['AMFI Total Expense Ratio explainer', a + '/investor/knowledge-center-info?zoneName=expenseRatio', 'Definition of TER'],
  risk: ['SEBI Investor Riskometer guide', 'https://investor.sebi.gov.in/riskometer.html', 'Riskometer and investing education'],
  kim: ['HDFC Key Information Memorandum index', h + '/mutual-funds/fund-documents/kim', 'KIM document lookup'],
  sid: ['HDFC Scheme Information Document index', h + '/mutual-funds/fund-documents/sid', 'SID document lookup'],
  ek: ['HDFC ELSS Tax Saver KIM, 25 Nov 2026', f + '/KIM/2026-11/KIM_HDFC%20ELSS%20-%20Tax%20Saver%20Fund%20dated%20November%2025%2C%202026.pdf?VersionId=jusR0.yTxErEAffHZFY1oWzaCjI.yq8x', 'ELSS KIM lookup'],
};
const schemes = [
  {name:'HDFC Large Cap Fund', match:/\blarge[ -]?cap\b/, direct:'ld', regular:'lr', facts:'lf', sip:100, benchmark:'NIFTY 100 Total Return Index (TRI)', expenses:{Direct:'1.00%',Regular:'1.56%'}},
  {name:'HDFC Flexi Cap Fund', match:/\bflexi[ -]?cap\b/, direct:'fd', regular:'fr', facts:'ff', sip:100, benchmark:'NIFTY 500 Total Returns Index (TRI)', expenses:{Direct:'0.74%',Regular:'1.34%'}},
  {name:'HDFC ELSS Tax Saver Fund', match:/\b(elss|tax[ -]?sav(?:er|ing))\b/, direct:'ed', regular:'er', facts:'index', kim:'ek', sip:500, benchmark:'NIFTY 500 Total Returns Index (TRI)', expenses:{Direct:'1.18%',Regular:'1.75%'}, elss:true},
];
const checked = '6 December 2026';
const disclaimer = 'Facts-only. No investment advice.';
const examples = [
  'What is the minimum SIP for HDFC Flexi Cap Fund?',
  'What is the exit load for HDFC Large Cap Fund?',
  'How do I download a capital-gains statement?',
];
const records = schemes.flatMap(s => {
  const records = [
    ['sip', s.direct, 'The minimum SIP for ' + s.name + ' is ₹' + s.sip + '.'],
    ['benchmark', s.direct, s.name + ' uses the ' + s.benchmark + ' as its benchmark.'],
    ['risk', s.elss ? s.direct : s.facts, 'The published Riskometer for ' + s.name + ' shows Very High risk.'],
    ['exit', s.direct, s.elss ? s.name + ' lists no exit load and has a three-year lock-in.' :
      s.name + ' charges a 1% exit load on units redeemed or switched out within one year of allotment. HDFC lists no exit load after one year.'],
    ['lock', s.direct, s.elss ? 'Units of ' + s.name + ' are subject to a three-year lock-in.' : 'The scheme page lists no lock-in for ' + s.name + '.'],
  ];
  for (const plan of ['Direct','Regular']) {
    records.push(['ter-' + plan, s[plan.toLowerCase()], 'HDFC lists a total expense ratio of ' +
      s.expenses[plan] + ' for the ' + plan + ' Plan of ' + s.name + ' in the checked snapshot.']);
  }
  return records.map(([topic, source, answer]) => ({scheme:s.name, topic, source, answer}));
});
if (typeof module !== 'undefined') module.exports = {sources,schemes,records,examples,checked,disclaimer};
