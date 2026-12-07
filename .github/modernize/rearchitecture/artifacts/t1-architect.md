# t1 — BurgerFlow architecture, data-flow, and integration boundaries

## Summary

BurgerFlow is a single-company POS application with a React/Vite browser client, an Express/Node API, and a MySQL persistence layer. The current schema and repositories are global: there is no company/branch identity or branch predicate in the observed data model. The order workflow crosses catalog, inventory, cash, and audit concerns in one MySQL transaction. Delivery has a status-only endpoint and disabled request stubs; payment-provider, ERP, and fiscal issuance integrations are not present in the inspected source.

The confirmed completion scope can fit the existing modular-monolith shape. It must not be described as multi-branch-ready until branch ownership/context is represented and every branch-owned query and mutation is scoped. Provider adapters should fail closed and remain non-transactional while no provider is selected; fiscal work must remain a disabled structural boundary, not document issuance.

## Upstream Artifacts Consumed

- `.github/modernize/rearchitecture/clarification.md` — approved deployment, company/branch, provider, fiscal, and compatibility constraints.
- `.github/modernize/rearchitecture/board.md` — read-only task sequencing and worktree-preservation constraints.
- `.github/modernize/rearchitecture/artifacts/*-fanout.md` — no topology/fanout artifact was found.

## Evidence Mapping

- `clarification.md#Generic` — one company with multiple branches; provider-neutral integrations disabled; fiscal structure only → current source evidence and downstream boundary recommendations below.
- `clarification.md#Backend` — preserve current endpoints and use safe in-place migrations → existing route mounts and runtime SQL migration mechanism below.
- `clarification.md#Downstream Usage Notes` — no real external transactions or fiscal issuance → delivery/payment/ERP/fiscal boundary below.

## Existing Architecture

### Runtime and layers

- **Browser:** React 19 SPA, Vite 8, React Router 7. `frontend/src/main.jsx` mounts `App`; `frontend/src/App.jsx` defines `/login`, `/dashboard`, `/pedidos`, `/cardapio`, `/estoque`, `/caixa`, `/cozinha`, and `/gerencial`.
- **API:** CommonJS Express 5 application. `backend/src/server.js` initializes the database, applies migrations, then listens on `PORT` (default 3006). `backend/src/app.js:36-77` defines health and mounts API route modules.
- **Backend layering:** route modules compose auth/validation/RBAC middleware and controllers; controllers call domain services; services coordinate repositories and transaction boundaries; repositories issue SQL using the shared `mysql2/promise` pool (`backend/src/config/db.js`).
- **Persistence:** MySQL 8 schema in `databases/schema.sql`, with 12 declared tables. Runtime migrations are discovered from `backend/migrations/` using `YYYY-MM-DD-kebab-name.sql` filenames (`backend/src/database/migrate.js`); `databases/*.sql` also contains separately maintained schema/seed/migration scripts.
- **Observed source scale:** 62 JavaScript files under `backend/src`; 45 files under `backend/src/modules`; 12 backend route files; 11 JSX files under `frontend/src/components`. The module directory contains 10 controllers, 10 services, and 9 repositories. These are filesystem counts from the task workspace, not a LOC or quality metric.

| Backend domain module | JS files |
|---|---:|
| auth | 5 |
| cash | 5 |
| integrations | 2 |
| inventory | 4 |
| kitchen | 4 |
| management | 5 |
| orders | 6 |
| products | 6 |
| reports | 4 |
| users | 4 |

### Main API surfaces

Mounts are in `backend/src/app.js`:

| Surface | Routes / responsibilities | Evidence |
|---|---|---|
| Health | `GET /api/health`, checks MySQL and reports unavailable DB as 503 | `backend/src/app.js:36-60` |
| Authentication | login, token verification, password change | `backend/src/app.js:62`, `backend/src/modules/auth/auth.routes.js` |
| Catalog | items, typed products/ingredients/combos/promotions, menu | `backend/src/app.js:63-68` |
| Inventory | stock list, movement, movement history | `backend/src/app.js:69`, `backend/src/modules/inventory/inventory.routes.js` |
| Cash | open/close, cash movements, sales, open cash registers; includes test endpoints | `backend/src/app.js:70-71`, `backend/src/modules/cash/cash.routes.js` |
| Users and management authorization | user administration and manager authorization | `backend/src/app.js:72-73` |
| Reports | products sold for date range | `backend/src/app.js:74`, `backend/src/modules/reports/report.routes.js` |
| Orders | list/create and order-status update/correction | `backend/src/app.js:75`, `backend/src/modules/orders/order.routes.js` |
| Kitchen | order listing and status changes | `backend/src/app.js:76`, `backend/src/modules/kitchen/kitchen.routes.js` |
| Delivery integration | status plus inbound order/status stubs | `backend/src/app.js:77`, `backend/src/modules/integrations/delivery.routes.js:8-13` |

Most API endpoints require a Bearer JWT. Role checks are enforced at route middleware; the token currently carries user id, email, and access level (`backend/src/modules/auth/auth.service.js`). It carries no company or branch context.

### Key data flows

1. **Browser request:** route page/component → domain service under `frontend/src/services/` → `fetch` with the shared API base and stored Bearer token → Express route middleware → controller → service → repository → MySQL.
2. **Sale creation:** `POST /api/pedidos` validates an open cash register, resolves active sellable catalog items and prices/promotions, computes ingredient consumption, checks stock policy, then writes order, order lines, stock movements, cash movement/totals, and audit information inside a transaction (`backend/src/modules/orders/order.service.js:252-361`). Failure rolls back that transaction. Delivery/payment execution is not part of this flow.
3. **Inventory movement:** inventory service validates item/unit, updates current stock and records a movement atomically (`backend/src/modules/inventory/inventory.service.js:32-97`).
4. **Reporting:** management page calls `GET /api/gerencial/relatorios/produtos-vendidos`; repository aggregates non-cancelled order lines over a date range. Current report is item quantity/value, not branch-aware, executive consolidation, or export.
5. **Delivery status UI:** management page requests the authenticated delivery status endpoint. The status currently returns `provider: null`, `not_configured`; POST stubs return 503 with `DELIVERY_INTEGRATION_NOT_CONFIGURED` (`backend/src/modules/integrations/delivery.controller.js`, `delivery.routes.js`).
6. **Authentication state:** the browser stores token, user JSON, and a login flag in local storage (`frontend/src/App.jsx`, `frontend/src/utils/auth.js`). Server-side authorization derives role from the JWT; no branch assignment is currently resolved.

## Existing Data Model and Branch Readiness

`databases/schema.sql` currently declares:

| Entity/table | Current purpose / links |
|---|---|
| `usuarios` | Staff identity, role, active state; email is unique. |
| `itens` | Shared product, ingredient, combo, and promotion catalog base. |
| `estoque_ingredientes` | One stock row per ingredient (`ingrediente_id` unique). |
| `produto_ingredientes` | Product-to-ingredient composition. |
| `combo_itens` | Combo-to-product composition. |
| `promocoes` | Promotion item and original item/price/date relationship. |
| `caixas` | Cash register session, operator, opening/closing totals and approvals. |
| `pedidos` | Order header, cash/user references, order/payment status and totals. |
| `pedido_itens` | Snapshot of item name/type/price/discount/subtotal per order. |
| `movimentacoes_estoque` | Ingredient stock movement history, optionally linked to order. |
| `caixa_movimentos` | Cash movement journal, optionally linked to order/user/approver. |
| `auditoria` | User action audit record and JSON details. |

The observed schema has **no `empresa`, `filial`/branch, supplier, purchase order, payable, receivable, bank settlement/reconciliation, provider transaction, ERP sync, or fiscal document table**. Existing stock is keyed to ingredient globally, cash/order records have no branch key, and users have no branch membership. Existing repositories and reports query across the shared tables without branch predicates; examples include `orderRepository.list` and `reportRepository.getProductsSold`.

**Branch implementation boundary:** branch ownership and the authenticated branch context must be resolved on the server and passed through controller/service/repository methods. Do not trust an arbitrary request-supplied branch id as authorization. Before representing multi-branch as supported, audit every read/write of branch-owned orders, cash, stock/movements, staff actions, and reports; decide explicitly which catalog/configuration data is company-wide versus branch-owned. Existing rows need a deterministic backfill/default branch before branch-required constraints can be enforced. Preserve legacy API behavior while adding context safely, and verify isolation with focused cross-branch tests.

## External Integration Boundaries

| Boundary | Current state | Completion constraint |
|---|---|---|
| Delivery | Authenticated status and two 503 stubs; provider absent. | Keep an adapter/provider interface separate from order-domain logic. Default capability is disabled; status may be inspected, but no outbound/inbound transaction is executed until a provider is explicitly selected/configured and independently enabled. |
| Payment | Order fields store `forma_pagamento` and `status_pagamento`; cash movement records sales. No payment SDK/client/provider route was found. | Provider-neutral adapter boundary only until provider choice; don't capture/charge/refund or infer confirmed payment from local status fields. |
| ERP | No ERP client, queue, export/import, or sync module found. | Define a disabled boundary only; no external calls or credential assumptions. Keep synchronization state/idempotency outside ordinary order persistence if later activated. |
| Fiscal | No fiscal issuer/integration was found. UI explicitly labels the receipt “sem valor fiscal” in `frontend/src/components/Gerencial/Gerencial.jsx`. | Structural, disabled interface/status only. Do not emit invoices, tax receipts, fiscal identifiers, or claim compliance until jurisdiction, provider, tax rules, and certification requirements are defined. |
| Database | MySQL pool and SQL repositories; runtime migration lock and ordered migration execution. | New schema work should use the existing runtime migration directory/naming pattern, be additive/backfillable, and avoid changing the existing Compose/Docker/backup work owned elsewhere. |

Provider adapters should be isolated behind interfaces and expose explicit capability/configuration state. Until activated, transaction methods should reject locally as “not configured” before any network/client initialization; no credentials, test transactions, or external service calls are part of this scope.

## Scope Gaps for Downstream Design

- **Branch model and isolation:** absent in current persisted model and request/auth context.
- **Procurement:** inventory has manual entry/exit/adjustment movements; supplier and purchase-order workflow are absent.
- **Finance:** cash-session movements and order payment labels exist; accounts payable/receivable, settlement, bank reconciliation, and period close are absent.
- **Provider integration:** delivery is a disabled stub; payment and ERP adapters do not exist.
- **Fiscal:** only a non-fiscal receipt label is visible; no issuance contract exists.
- **Executive reporting/export:** one products-sold report exists; branch/date filters, consolidated KPIs, and export format are not present.
- **Validation:** existing project tests are owned by implementation/test roles; this analysis did not change code or run a build. Runtime Docker validation is explicitly conditional on Docker availability per clarification.

## Downstream Guidance

1. DBA: treat clarification as authoritative for one company/multiple branches, safe in-place migration, and disabled external boundaries. Design branch ownership and an existing-row backfill before claiming isolation.
2. Backend: preserve current route contracts; keep branch authorization/context out of untrusted client-only state. Reuse route/controller/service/repository separation and transaction conventions.
3. Frontend: retain current React/router patterns; display explicit disabled/not-configured state for external integrations and distinguish non-fiscal receipts from fiscal documents.
4. Teamlead/tester: add isolation tests that prove a branch cannot read or mutate another branch's records; verify disabled adapter calls make no external requests; test financial posting/reconciliation atomically; include report/export boundary cases.

## Findings

- **HIGH:** Current global data model and unscoped repository queries are incompatible with a multi-branch support claim until branch context and data isolation are implemented.
- **HIGH:** Supplier purchasing and accounts payable/receivable/reconciliation are not present; existing stock and cash movements are not substitutes for those workflows.
- **HIGH:** No real payment, ERP, or fiscal integration exists. Provider and fiscal choices remain blocking for live transactions/issuance; adapter skeletons can remain disabled.
- **INFO:** Delivery has a useful pre-existing disabled status/stub boundary that can be preserved rather than replaced.
