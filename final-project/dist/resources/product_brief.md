# Product brief — Groww Feedback Intelligence
## Problem and users
Product managers need recurring feedback grouped into actionable issues without losing evidence. Support agents need a repeatable factual answer to fees users struggle to reconcile. A manual workflow risks inconsistent wording and copying unverified claims.
**Job to be done:** When reviewing a week's feedback, identify the strongest signals and prepare an approved customer clarification without sending unreviewed financial communication.

## Evidence and priority
The 12-item sample contains three items on pricing, three on payment/settlement, three on feature requests, two on execution/portfolio and one on support. Pricing is tied for first. R01 directly asks to combine buy and sell charges, R02 questions small-order brokerage, R03 asks why P&L changes and suspects brokerage. We chose pricing because it is the only tied theme with a specific, publicly documented fee suitable for a neutral support response. R03 is a broad uncertainty signal; the system does not infer that fees were wrong or that all Groww customers share this issue.

## Proposed intervention
1. **Pre-order cost preview**: label per-order brokerage separately from taxes and, when applicable, DP charges; show an illustrative buy/sell pair. Measure fee-related help taps and order-confirmation comprehension.
2. **Payment status timeline**: display status, expected next milestone and support escalation. Measure time to first meaningful resolution.
3. **Feature feedback loop**: validate the F&O and scalper requests with affected segments before prioritization. Measure task success and request volume.

## Success metrics (proposed; not measured)
| Metric | Definition | Pilot target |
|---|---|---|
| Fee-confusion ticket rate | Fee-confusion contacts / 1,000 executed equity orders | 20% relative reduction vs baseline over four weeks |
| Explanation accuracy | Statements supported by current official sources / all factual statements | 100% |
| First-contact resolution | Fee contacts resolved without re-open within seven days / all fee contacts | +10 percentage points |
| Time to weekly pulse | Analyst time from CSV to approved output | 50% reduction |
| Approval integrity | Unauthorized writes / attempted unapproved writes | 0 |
Baseline and measurement require Groww's internal data; targets are hypotheses, not results.

## Rollout
Pilot with 2 PMs and 3 support agents for four weeks. Compare fee-related ticket rate with prior four weeks or matched control; audit 20 outputs weekly. Track false categorization, stale sources, mistaken fee explanations and repeat contacts. If fee facts change or fewer than 2 independent signals exist, abstain; require manual review before any write. Never auto-send.

## Trade-offs
Use one interpretable primary theme (simple count, possible loss of secondary themes). Use a curated official pricing knowledge base rather than arbitrary model knowledge. The public demo uses deterministic clustering; optional LLM path allows flexible classification but requires API credentials and validation. Sources are small and non-representative; extend with more recent authentic reviews before operational deployment.
