---
name: vendor-data-spike
description: "Use while scoping or planning an integration for Nimbus Nordic when the vendor's documentation does not cover what the design needs (field types and formats, nullability, paging, error shapes, what a real record looks like). Read real test data before the design is fixed, safely: test credentials only, nothing personal retrieved, fixtures anonymised, and the mapping tests on those fixtures as the first slice."
argument-hint: "The vendor, the endpoint or export, and the question the documentation leaves open"
---

# Vendor data spike — Nimbus Nordic

When an integration's design depends on something the vendor's documentation does not settle, read a
few real records from a test environment before the design is fixed. In the run that motivated this
skill, a real-data comparison cost 3 % of the tokens and found the one real bug: the vendor sent a
string where its spec said integer. The same fact found after implementation cost a rework round.

Documented behaviour is trusted (Tier 0 `framework-boundary.md`); a spike is for what is undocumented,
ambiguous, or contradicted by what you see.

## When

- In scoping or planning, before the design or the data model is fixed.
- Only for the questions the documentation leaves open; write them down first, one line each.
- Not for regulated data you cannot read safely (below): then a human prepares a fixture.

## How

1. **Credentials.** Use test-environment credentials only, read from the environment variable the
   project names, held in memory and never printed. They never enter a prompt, command output, log,
   transcript or fixture.
2. **Subjects.** Read synthetic or non-personal records (test accounts, demo products). Never retrieve
   personal, health or other regulated records through a model-operated tool. When only real people's
   data can answer the question, stop: a human exports and masks a fixture outside the model session
   and puts it in the case folder.
3. **Read-only.** GET and read-only queries only. A call that can write is not part of a spike.
4. **Fixtures.** Save what you read, anonymised, in the case folder's `samples/`, one file per shape,
   with a header line: the environment, the request, the date, and which values are real and which
   were replaced.
5. **Record the answers.** In the scope or plan, next to each open question: what the data showed, the
   sample file, and whether it confirms or contradicts the documentation. Note which of the test
   environment's data is real and which is fake, since test data often hides the edge cases.
6. **First slice.** The first implementation slice is the mapping tests on those fixtures, so the
   design meets the real shapes before anything is built on them.

## Don't

- Don't print or log a response that might hold a credential, a token or personal data; write it to
  a file and read the fields you need.
- Don't widen the spike into a prototype; it answers the written questions and stops.
- Don't treat one environment's data as the contract; note where production may differ.
