# Single-Store Legacy Branch Gate

Legacy activity may be assigned to `Unidade principal` only after an operator confirms the dataset represents one physical store; ambiguity must halt rollout rather than trigger guessed ownership.

## What Happened
For BurgerFlow task t2.1, the product scope explicitly allowed a deterministic default branch mapping under the current single-store assumption, while requiring confirmation before production. This surfaced the need to keep data assignment, backup/restore proof, branch isolation, and Docker runtime as distinct release gates.

## Takeaway
Treat the default branch mapping as conditional—not proof of multi-branch readiness. Require operator confirmation, non-production rehearsal, unchanged record counts, idempotency, tested rollback, and complete cross-branch read/write isolation evidence before production approval.

## History
- 2026-12-07 (burgerflow-2.0/t2.1): initial
