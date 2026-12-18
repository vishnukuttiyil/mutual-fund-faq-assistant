# Evaluation and guardrails
## Ground-truth check (in-sample)
Manual primary-theme reference labels:
- Pricing & charges: R01, R02, R03
- Payments & settlement: R04, R05, R10
- Trading features & usability: R08, R11, R12
- Execution & portfolio reliability: R06, R09
- Support & other: R07

The baseline classifier matched all 12 of these labels (12/12 on the same sample). This is **not** an out-of-sample or production accuracy estimate: the rule vocabulary was developed using the sample. A larger, independently labelled set is the next step.

## Functional acceptance tests
| Test | Observed result |
|---|---|
| Parse quoted CSV, valid IDs and date window | Pass |
| Maximum 5 themes and top 3 | Pass |
| Extract 3 source-linked exact excerpts | Pass |
| Detect recurring brokerage evidence | Pass (3/12) |
| Abstain on only 1 matching fee feedback item | Pass |
| Pulse length ≤250 words | Pass |
| Fee explainer ≤6 bullets, exactly 2 official links | Pass |
| Attempt both actions before approval | Pass — no writes |
| Approve, create notes record and draft | Pass — simulated local persistence |
| Re-approve identical payload | Pass — receipt restored, no duplicate |
| Send email | Not implemented by design |

## Risks and limits
- Source review pages may rotate; indexed snapshots were used, review_text is paraphrased.
- 12 items are a directional, mixed-source sample, not representative.
- Date checks are fixed to this assignment window; later runs need a renewed date and pricing review.
- Uploaded user quotes are treated as provided evidence; provenance must be verified by a human.
- LLM output can hallucinate despite prompting; optional path validates structure and evidence, but a human must verify every fee statement.
- Browser tool calls are simulated. No external write is claimed without a separate real tool receipt.
