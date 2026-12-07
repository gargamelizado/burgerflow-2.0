## [t1] Document current architecture and integration boundaries
- Codebase/domain discoveries: BurgerFlow is a React/Vite + Express/MySQL modular monolith; sale posting transaction spans order, stock, cash, and audit data. Existing entities and queries are branch-global. Delivery status exists as an explicit disabled stub; payment, ERP, procurement, AP/AR/reconciliation, and fiscal issuance were not found.
- Wrong assumptions and corrections: the rearchitecture `context.md`, `decisions.md`, role log/inbox, and expected `project-profile.yaml` were absent; relied on board, clarification, and direct repository evidence instead.
- Debugging dead-ends and what actually worked: an unfiltered recursive inventory traversed generated dependencies and produced excessive output; excluding `node_modules` and using focused route/schema searches yielded usable evidence.
- Techniques/patterns worth reusing for future tasks: trace an order through route → controller → service → repository → transaction to identify data ownership; inspect the full repository/query layer, not just schema, before claiming branch isolation.
- Learnings consumed: []

## [t1.1] Reassess architecture severity against approved scope
- Codebase/domain discoveries: Approved requirements distinguish intentional disabled provider/fiscal operation from missing safe boundaries; branch scoping, legacy assignment, and financial integrity remain release gates. The PM artifact turns these distinctions into traceable REQ and SC evidence.
- Wrong assumptions and corrections: The original HIGH finding for absent live providers/fiscal issuer overstates current risk because activation and issuance are expressly out of scope; safe disabled interfaces remain required.
- Debugging dead-ends and what actually worked: `context.md`, `decisions.md`, and `team/architect/inbox.md` are absent in this workspace; board, clarification, t1, t2, and project profile provided sufficient approved context.
- Techniques/patterns worth reusing for future tasks: Separate potential impact severity from acceptance status and environment-blocked verification; label inherited source findings as not freshly audited.
- Learnings consumed: [architect/branch-scope-and-disabled-adapters]

## [t1.1.1] Separate accepted scope gaps from unresolved architecture blockers
- Codebase/domain discoveries: Branch model, procurement, AP/AR/reconciliation, and reporting/export are accepted implementation gaps. Live delivery/payment/ERP, fiscal issuance, legal requirements, and Docker runtime validation remain blockers or intentional disabled outcomes.
- Wrong assumptions and corrections: Provider/fiscal absence is not itself a defect when implemented as fail-closed boundaries; branch support cannot be inferred from a branch_id column or migration alone.
- Debugging dead-ends and what actually worked: Reused t1/t1.1/t2/clarification evidence and a read-only worktree scan; did not touch infrastructure or pre-existing source changes.
- Techniques/patterns worth reusing for future tasks: Keep a release-gate table plus an explicit blocked-table, and route downstream roles by evidence rather than inventing external decisions.
- Learnings consumed: [architect/branch-scope-and-disabled-adapters]

## [t1.2] Define target architecture and release gates
- Codebase/domain discoveries: Keep procurement, finance, branch scoping, adapters, fiscal boundary, and reporting inside the current Express/MySQL modular monolith; use server-resolved branch scope and shared report calculations.
- Wrong assumptions and corrections: Adding a branch column or testing only a happy path is insufficient; every affected branch-owned read/write and related record path needs isolation evidence.
- Debugging dead-ends and what actually worked: Missing root `context.md` and `decisions.md` remain absent; used the board, prior architecture artifacts, t2 acceptance criteria, clarification, and role learning. Docker, `docker-compose`, and local YAML parsers were unavailable, so Compose static validation could not be completed.
- Techniques/patterns worth reusing for future tasks: Treat legacy assignment as a staged backfill to deterministic `Unidade principal` only under operator-confirmed single-store assumptions; test backup restore and reruns, and do not rely on transactional rollback for MySQL DDL.
- Learnings consumed: [architect/branch-scope-and-disabled-adapters]

## [t1.3] Specify branch scope and disabled integration contracts
- Codebase/domain discoveries: Current JWT middleware populates only user identity/access level; existing delivery status is local and its operation stubs return 503; current sales report SQL aggregates without branch scope.
- Wrong assumptions and corrections: A caller-supplied branch selector is not authorization; do not imply branch isolation until every existing and new branch-owned query and mutation has evidence.
- Debugging dead-ends and what actually worked: Focused reads of auth middleware, token creation, delivery routes/controller, and report route/service/repository confirmed where the new boundary must sit.
- Techniques/patterns worth reusing for future tasks: Resolve membership server-side into an immutable request context, inject it through services/repositories, and make the disabled adapter reject before constructing any client. Keep reporting/export on one scoped result.
- Learnings consumed: [architect/branch-scope-and-disabled-adapters]
