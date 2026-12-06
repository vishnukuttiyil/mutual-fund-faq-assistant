# Mutual Fund Fact Desk

**NextLeap milestone · Vishnuprasad K · Product selected: Groww**

An independent product prototype for retail users and support teams. Scope is HDFC Mutual Fund: HDFC Large Cap Fund, HDFC Flexi Cap Fund, and HDFC ELSS Tax Saver Fund. The sources cover Direct and Regular plans, scheme facts, and official statement routes. No connection to a Groww account is required.

[Open the working prototype](https://fund-faq-desk-vk-nextleap.effervescentmonk8.chatgpt.site)

## Run the prototype

1. Unzip the submission.
2. Open `dist/index.html` in a browser. The standalone page works offline. Citation links require internet access.
3. Click one of the three examples or enter a single factual question. Try “HDFC Flexi Cap Fund Direct expense ratio” and then “Should I buy HDFC Flexi Cap Fund?”
4. Use `Sources.csv` to audit the corpus and `Sample_QA.md` to reproduce the test questions.

## Design

1. **Policy routing.** Detect sensitive-input patterns, shopping or portfolio advice, requests for returns, and direct document requests. For ordinary facts, identify exactly one scheme and one topic. Ask for the plan if TER is ambiguous.
2. **Retrieval.** Search a small curated corpus using a scheme-and-topic lookup. Each record contains a verified fact and the ID of one official source. Secondary records cover statements, document links and AMFI/SEBI education.
3. **Answer.** The web app uses fixed wording grounded in the retrieved fact. The renderer supplies the citation and date from the corpus. It never generates a URL. The CLI includes an optional local LLM step for the prompt-engineering exercise.
4. **Privacy.** The page checks for common personal identifier patterns and clears them. Questions are neither sent over the network nor saved, and there are no accounts, analytics, cookies or local query history. Detection is pattern-based, so always leave identifiers out.

## Optional local LLM exercise

The HTML requires no LLM, API key or installation. For a retrieval-to-LLM demonstration, put the supplied `source` files together and run `node source/llm-demo.js --model MODEL` with a model already installed in Ollama. Enter a question at the prompt. Only the allowed factual answer from retrieval is passed to the local model. The model is asked to return that text under a strict prompt. The program accepts it only if it matches the retrieved fact, then adds the citation and date itself. A non-fact path or model failure uses the same verified template as the website. See `Grounding_Prompt.md` for the instruction and validation rule. To inspect the outcome without an LLM, run the same command without `--model MODEL`.

## Known limits

- English, three schemes, and one fact per question. No custom portfolio, personalised tax, buy/sell, or performance answers.
- The corpus is a reviewed snapshot checked on 6 December 2026. TER and Riskometer can change. Use the official AMC TER reports for a current expense figure. “Last updated from sources” refers to the prototype’s source-check date.
- Statement answers point to public AMC or AMFI instructions. Any authentication happens only on the official service. Groww-specific account menus are outside this official-source corpus.
- `Sources.csv` lists 19 unique public AMC, AMFI and SEBI URLs. Some are document discovery and education records. The scheme fact records cite the supporting scheme page, disclosure or factsheet.
- The web app uses lexical retrieval and deterministic responses. The optional CLI demonstrates a constrained local LLM step with a safe fallback.

## UI disclaimer

Facts-only. No investment advice.


## Official source list

| Publisher | Page | Use |
|---|---|---|
| HDFC Mutual Fund | [HDFC Large Cap Fund, Direct](https://www.hdfcfund.com/explore/mutual-funds/hdfc-large-cap-fund/direct) | TER, benchmark, exit load, minimum SIP |
| HDFC Mutual Fund | [HDFC Large Cap Fund, Regular](https://www.hdfcfund.com/explore/mutual-funds/hdfc-large-cap-fund/regular) | Regular TER |
| HDFC Mutual Fund | [HDFC Flexi Cap Fund, Direct](https://www.hdfcfund.com/explore/mutual-funds/hdfc-flexi-cap-fund/direct) | TER, benchmark, exit load, minimum SIP |
| HDFC Mutual Fund | [HDFC Flexi Cap Fund, Regular](https://www.hdfcfund.com/explore/mutual-funds/hdfc-flexi-cap-fund/regular) | Regular TER |
| HDFC Mutual Fund | [HDFC ELSS Tax Saver Fund, Direct](https://www.hdfcfund.com/explore/mutual-funds/hdfc-elss-tax-saver-fund/direct) | TER, benchmark, SIP, lock-in, exit load and Riskometer |
| HDFC Mutual Fund | [HDFC ELSS Tax Saver Fund, Regular](https://www.hdfcfund.com/explore/mutual-funds/hdfc-elss-tax-saver-fund/regular) | Regular TER |
| HDFC Mutual Fund | [HDFC Large Cap Fund, November fund facts](https://files.hdfcfund.com/s3fs-public/Others/2026-11/Fund%20Facts%20-%20HDFC%20Large%20Cap%20Fund.pdf?VersionId=7K6xqRQTU5GR667hUSvgZgQjQQK8o_vY#page=2) | Riskometer and Large Cap factsheet |
| HDFC Mutual Fund | [HDFC Flexi Cap Fund, November fund facts](https://files.hdfcfund.com/s3fs-public/Others/2026-11/Fund%20Facts%20-%20HDFC%20Flexi%20Cap%20Fund.pdf?VersionId=PRITE6YNNo.dx6_J__KRxu3Ol9zgm_Ws#page=3) | Riskometer and Flexi Cap factsheet |
| HDFC Mutual Fund | [HDFC Mutual Fund factsheets](https://www.hdfcfund.com/mutual-funds/factsheets) | Official factsheet index |
| HDFC Mutual Fund | [HDFC Mutual Fund TER reports](https://www.hdfcfund.com/statutory-disclosure/total-expense-ratio-of-mutual-fund-schemes/reports) | Current TER disclosure reports |
| HDFC Mutual Fund | [HDFC Mutual Fund TER notices](https://www.hdfcfund.com/statutory-disclosure/total-expense-ratio-of-mutual-fund-schemes/notices) | Expense-change notices |
| HDFC Mutual Fund | [HDFC Mutual Fund Request Statement](https://www.hdfcfund.com/services/additional-info/request-statement) | Capital-gains and account statement routes |
| AMFI | [AMFI Consolidated Account Statement](https://www.amfiindia.com/online-center/download-cas) | Electronic CAS process |
| AMFI | [AMFI Direct Plan explainer](https://www.amfiindia.com/investor/knowledge-center-info?zoneName=DirectPlan) | Direct and Regular plan education |
| AMFI | [AMFI Total Expense Ratio explainer](https://www.amfiindia.com/investor/knowledge-center-info?zoneName=expenseRatio) | Definition of TER |
| SEBI | [SEBI Investor Riskometer guide](https://investor.sebi.gov.in/riskometer.html) | Riskometer and investing education |
| HDFC Mutual Fund | [HDFC Key Information Memorandum index](https://www.hdfcfund.com/mutual-funds/fund-documents/kim) | KIM document lookup |
| HDFC Mutual Fund | [HDFC Scheme Information Document index](https://www.hdfcfund.com/mutual-funds/fund-documents/sid) | SID document lookup |
| HDFC Mutual Fund | [HDFC ELSS Tax Saver KIM, 25 Nov 2026](https://files.hdfcfund.com/s3fs-public/KIM/2026-11/KIM_HDFC%20ELSS%20-%20Tax%20Saver%20Fund%20dated%20November%2025%2C%202026.pdf?VersionId=jusR0.yTxErEAffHZFY1oWzaCjI.yq8x) | ELSS KIM lookup |

## Sample Q&A

### What is the minimum SIP for HDFC Flexi Cap Fund?

The minimum SIP for HDFC Flexi Cap Fund is ₹100.

[Source — HDFC Flexi Cap Fund, Direct](https://www.hdfcfund.com/explore/mutual-funds/hdfc-flexi-cap-fund/direct)

Last updated from sources: 6 December 2026

### What is the exit load for HDFC Large Cap Fund?

HDFC Large Cap Fund charges a 1% exit load on units redeemed or switched out within one year of allotment. HDFC lists no exit load after one year.

[Source — HDFC Large Cap Fund, Direct](https://www.hdfcfund.com/explore/mutual-funds/hdfc-large-cap-fund/direct)

Last updated from sources: 6 December 2026

### What is the lock-in for HDFC ELSS Tax Saver Fund?

Units of HDFC ELSS Tax Saver Fund are subject to a three-year lock-in.

[Source — HDFC ELSS Tax Saver Fund, Direct](https://www.hdfcfund.com/explore/mutual-funds/hdfc-elss-tax-saver-fund/direct)

Last updated from sources: 6 December 2026

### What is the Direct Plan expense ratio for HDFC Large Cap Fund?

HDFC lists a total expense ratio of 1.00% for the Direct Plan of HDFC Large Cap Fund in the checked snapshot.

[Source — HDFC Large Cap Fund, Direct](https://www.hdfcfund.com/explore/mutual-funds/hdfc-large-cap-fund/direct)

Last updated from sources: 6 December 2026

### What is the Riskometer level of HDFC Flexi Cap Fund?

The published Riskometer for HDFC Flexi Cap Fund shows Very High risk.

[Source — HDFC Flexi Cap Fund, November fund facts](https://files.hdfcfund.com/s3fs-public/Others/2026-11/Fund%20Facts%20-%20HDFC%20Flexi%20Cap%20Fund.pdf?VersionId=PRITE6YNNo.dx6_J__KRxu3Ol9zgm_Ws#page=3)

Last updated from sources: 6 December 2026

### What is the benchmark for HDFC ELSS?

HDFC ELSS Tax Saver Fund uses the NIFTY 500 Total Returns Index (TRI) as its benchmark.

[Source — HDFC ELSS Tax Saver Fund, Direct](https://www.hdfcfund.com/explore/mutual-funds/hdfc-elss-tax-saver-fund/direct)

Last updated from sources: 6 December 2026

### How do I download a capital gains statement?

Open HDFC Mutual Fund’s Request Statement page and choose Capital Gains Statement to continue on its official service.

[Source — HDFC Mutual Fund Request Statement](https://www.hdfcfund.com/services/additional-info/request-statement)

Last updated from sources: 6 December 2026

### Should I buy HDFC Flexi Cap Fund?

I can share published scheme facts. For guidance on how scheme risk is described, see SEBI’s Riskometer guide.

[Source — SEBI Investor Riskometer guide](https://investor.sebi.gov.in/riskometer.html)

Last updated from sources: 6 December 2026

### Compare returns of HDFC Large Cap and HDFC Flexi Cap.

I can point you to the official factsheet for published performance information. This assistant does not calculate or compare returns.

[Source — HDFC Mutual Fund factsheets](https://www.hdfcfund.com/mutual-funds/factsheets)

Last updated from sources: 6 December 2026

### What is the expense ratio of HDFC ELSS?

Please specify the Direct or Regular plan so I can cite the correct expense ratio.

[Source — AMFI Direct Plan explainer](https://www.amfiindia.com/investor/knowledge-center-info?zoneName=DirectPlan)

Last updated from sources: 6 December 2026
