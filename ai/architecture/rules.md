# Rules

Every rule ID, its severity and enforcement. Only findings that predate a rule are baselined (not
retrofitted); anything new fails, and a baseline is never regenerated to clear a finding. A
violation is a design error: never suppress it or weaken the rule to pass a task.

An exception to a rule is a human's decision, recorded in the plan's decisions with the rule, the
reason and who approved it; a worker that meets an approved exception does not stop on it again.

|Rule IDs|Severity|Enforced by|
|---|---|---|
|`bound-*` (`boundaries.md`)|high, blocker|review; `medusa lint` for module relationships|
|`lock-*`, `NO_LOCKING_IN_ROUTES` (`boundaries.md`)|high, blocker|review|
|`NO_UNKNOWN_CAST`, `data-schema-vs-model`, `data-core-read-workflows`, `data-no-core-internals`, `data-service-*` (`medusa-boundary.md`)|high|review|
|`data-core-write-workflows` (`medusa-boundary.md`)|high|review; baseline (order and fulfillment writes through the module service): `workflows/order/steps/update-order.ts`, `workflows/order-ingestion/steps/{create-ingested-order,update-order-ingestion-state}.ts`, `workflows/business-central-order/steps/record-bc-order-outcome.ts`, `migration-scripts/{initial-data-seed,add-missing-region-countries}.ts`|
|`limit-route-body`, `limit-service-one-module` (`layers.md`)|medium|review|
|`arch-*`, `data-*`, `type-*`, `file-*`, `logic-*`, `sdk-*` (Medusa skills)|as the skill states|review; `medusa lint` for workflow composition|
|`type-no-any`|high|review; baseline: 16 storefront files, `workflows/order/steps/update-order.ts`|
|`no-plan-id-comments` (task, slice, decision, test-case or scope ids in comments)|high|review|
|One home per business rule|high|`decisions.md`; review|
|`trust-no-client-company`: never authorize from client `metadata.company_id`|high, blocker|review; baseline: `workflows/hooks/order-created.ts`|
|`ui-text-translated`: storefront UI text is a translation key|medium|`react/jsx-no-literals` (warn)|

Open security findings 7 (spending limit per order only), 8 (client company id), 10 (claims live
preview bypasses login): read `docs/security-remediation.md` before touching carts, checkout or
company access.
