## [t2] Defined completion-scope acceptance criteria
- Product scope is explicitly bounded by confirmed answers in `clarification.md`: one company with multiple branches; delivery/payment/ERP remain provider-neutral and disabled; fiscal integration is structural only and does not issue documents.
- Used observable branch-isolation, procurement-to-payables, receivables/reconciliation, reporting/export, disabled-boundary, and regression criteria; left implementation design to downstream roles.
- Recorded assumptions explicitly: suppliers are company-shared, CSV is the default export, and existing authorization continues to govern branch selection.
- No PM learnings were available or consumed: [learnings-loaded] (none)

## [t2.1] Specified deterministic legacy-branch mapping and rollout gates
- Defined conditional assignment to exactly one `Unidade principal` only after operator confirmation of the single-store assumption; ambiguous or multi-store data halts the migration.
- Added observable backup/restore, non-production rehearsal, record-preservation, idempotency, rollback, branch-isolation, Docker runtime, and end-to-end release gates.
- No migration or source implementation was run; production migration remains explicitly prohibited pending gate evidence and operator approval.
- No debugging dead ends; `context.md` and `decisions.md` were absent from the provided rearchitecture directory, so assigned upstream artifacts and clarification were used as the available decision context.
- Learnings consumed: [architect/branch-scope-and-disabled-adapters]
