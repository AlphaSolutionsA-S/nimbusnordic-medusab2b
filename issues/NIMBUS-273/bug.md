# New storefront pages from the Medusa upgrade show English placeholder text in every language

- Tracker: Jira (NIMBUS) — https://alphasolutionsdk.atlassian.net/browse/NIMBUS-273
- Severity: Minor
- Area: Storefront (policy pages, search page, Adyen checkout, agent-facing pages)
- Reported by: Klaus Petersen
- Reported at: 2026-12-16T19:55:43Z
- Jira: yes (the user asked to register it, 2026-12-16)

## Summary
Since the storefront was upgraded to the latest Medusa B2B starter, some new pages show English
text whatever language the customer has chosen. The contact, privacy, returns, shipping and terms
pages still carry the starter's sample placeholder text, not Nimbus Nordic's own. The new search
page and its search box are English only, and the "Place order" button for card payment through
Adyen is not translated. The pages written for AI shopping agents (product descriptions for agents
and the site summary for AI tools) are English only.

## Steps to reproduce
1. Run the storefront from branch `chore/merge-upstream-medusa` (merge commit `308dd8f`).
2. Open `/dk/privacy` (or `/dk/contact`, `/dk/returns`, `/dk/shipping`, `/dk/terms`) with Danish
   chosen: English text including "This is placeholder content from the Medusa starter".
3. Open `/dk/search`: page text and the search form are English.
4. In checkout, with Adyen as the payment provider: the button reads "Place order".
5. `pnpm --filter @b2b-starter/storefront lint`: 24 `react/jsx-no-literals` warnings, all in the
   files below.

## Expected
Every page a customer can reach is in the customer's language (translation keys served from the
DB, `/store/ui-translations/:locale`) with Nimbus Nordic's own content, or is not reachable. A
decision on whether the agent-facing pages stay English.

## Actual
Hardcoded English in:
- `apps/storefront/src/app/[countryCode]/(main)/{contact,privacy,returns,shipping,terms}/page.tsx`
- `apps/storefront/src/modules/policies/templates/index.tsx` (starter placeholder notice)
- `apps/storefront/src/app/[countryCode]/(main)/search/page.tsx`
- `apps/storefront/src/modules/search/components/search-form` (search form)
- `apps/storefront/src/modules/checkout/components/payment-button/adyen-payment-button.tsx`
  ("Place order")
- Agent-facing: `apps/storefront/src/lib/util/product-markdown.ts` and
  `apps/storefront/src/app/llms.txt/route.ts` (English by design upstream; `convertToLocale` is
  given `locale: "en"`)

The policy pages are also linked from the agent checkout sessions as terms, privacy, refund and
shipping policies (`apps/storefront/src/lib/ucp/operations.ts`), so their content matters beyond
translation.

## Environment
- OS: any
- Browser / runtime: any
- Build / commit: `308dd8f` (upstream merge, branch `chore/merge-upstream-medusa`)
- Tenant / data context: any country and language other than English

## Evidence
- Lint output: `pnpm --filter @b2b-starter/storefront lint` (24 `react/jsx-no-literals` warnings)

## Analysis
*(Leave empty initially. Fill in `analysis.md` when investigation starts and link from here.)*

Related: NIMBUS-173 (earlier untranslated text), NIMBUS-274 (security review of the agent routes,
which may remove some of these pages).
