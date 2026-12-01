
# TypeScript

## Order of authority

Highest first: the repo's config (`eslint`, `prettier`, `tsconfig.json`, `.editorconfig`), the
conventions of the framework in use (file names, exports, test layout and error types: Medusa and
Next.js require default exports from route, page, workflow and subscriber files; Medusa code throws
`MedusaError`), the existing code's dominant style, then the choices below. When they disagree,
follow the higher one without asking.

## House choices

- `strict` stays on; never relax `strictNullChecks`, `noImplicitAny` or `strictFunctionTypes` in new
  files, and don't change `target` or `lib`.
- No `any`, `as any` or `as unknown as`; no `// eslint-disable` or `// @ts-ignore` without a comment
  saying why.
- Validate input at trust boundaries (where: `secure-coding-owasp`; here also CLI arguments) with a
  schema library (`zod`, `valibot`), not by hand.
- Where the framework does not dictate otherwise, a typed `Result<T, E>` for expected failures and
  exceptions for unexpected ones.
- No barrel files that re-export a whole folder; export only the public API.
- Log through the repo's logger with structured fields (`logger.info({ userId }, 'user signed in')`),
  never `console.log` in production paths. What never to log: `secure-coding-owasp`.
