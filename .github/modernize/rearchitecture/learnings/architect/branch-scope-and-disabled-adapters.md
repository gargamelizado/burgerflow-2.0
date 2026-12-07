# Branch Scope and Disabled Adapters

For BurgerFlow, branch readiness depends on server-resolved branch scope across every branch-owned query and mutation, not merely adding a `branch_id` column.

## What Happened
During t1 architecture analysis of BurgerFlow, the current MySQL schema and repositories were global and the JWT carried role/user identity without branch context. Delivery was a disabled status/stub boundary; no payment, ERP, or fiscal client was found. The user confirmed one company with multiple branches and no selected providers or fiscal requirements.

## Takeaway
Do not claim multi-branch support until branch context is authorized on the server, data access is consistently scoped, existing rows have a safe branch backfill, and cross-branch isolation tests pass. Keep provider adapters explicitly disabled until a provider is selected/configured; an adapter skeleton must not perform transactions. Fiscal interfaces remain non-issuing until jurisdiction and requirements are defined.

Keep the current Express/MySQL modular-monolith layers for purchasing, finance, integration boundaries, and reports. Pass a server-resolved branch scope into services/repositories; use one canonical report result for both UI and CSV. Treat the principal-branch backfill as an operator-confirmed single-store release step, and test idempotence plus backup restore/rollback rather than assuming MySQL DDL can be rolled back transactionally.

For authorization, resolve current branch membership server-side into a request-scoped context; a URL/header/body branch selector is never proof of access. For disabled provider ports, status is local/read-only and each transaction method must return a typed disabled error before constructing a network client or reading credentials. Fiscal issuance is a separate disabled port and must not create even a success-shaped local document record.

## History
- 2026-12-07 (burgerflow-2.0/t1): initial
- 2026-12-07 (burgerflow-2.0/t1.1): distinguish intentional absence of live provider/fiscal execution from an in-scope gap: disabled structural boundaries still require zero-network and no-false-success verification; retain HIGH release severity for branch isolation, legacy data assignment, and financial integrity.
- 2026-12-07 (burgerflow-2.0/t1.1.1): split accepted implementation gaps from unresolved blockers: branch isolation, legacy assignment and financial integrity remain release gates; provider/fiscal activation, credentials and Docker runtime stay outside implementation scope and must be reported as blocked rather than silently disabled or inferred.
- 2026-12-07 (burgerflow-2.0/t1.2): retain modular-monolith boundaries; require server-resolved branch scope, a canonical report/export calculation, and operator-confirmed deterministic legacy assignment with a tested recovery plan.
- 2026-12-07 (burgerflow-2.0/t1.3): use a persisted-membership check to build request-scoped branch context; disabled adapter and fiscal methods must fail before client/credential/network access and must not create false-success state.
