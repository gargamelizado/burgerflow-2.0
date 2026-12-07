# t2 — Product Acceptance Criteria: System Completion

**Status:** Ready for planning
**Product scope:** Complete the existing Burgerflow application for one company operating multiple branches, including purchasing, finance, disabled integration boundaries, executive reporting, and validation.
**Acceptance rule:** All in-scope requirements below must pass. “Provider disabled” and “fiscal issuance disabled” are intentional passing outcomes, not incomplete integrations.

## Upstream Artifacts Consumed

- `.github/modernize/rearchitecture/clarification.md` — confirmed company/branch scope, deployment context, provider-neutral disabled adapters, fiscal boundary, behavior-preservation and validation constraints.
- `.github/modernize/rearchitecture/board.md` — confirms this is the PM acceptance-criteria task and identifies the downstream data-design dependency.
- `.github/modernize/rearchitecture/artifacts/project-profile.yaml` — confirms existing full-stack application and the requested procurement, finance, multi-branch, integration, reporting, and validation domains.

## Evidence Mapping

- `clarification.md#Generic` → scope, exclusions, existing behavior preservation, Docker/runtime limitation, and validation requirements in this artifact.
- `clarification.md#Backend` → requirements to preserve authentication and existing endpoint behavior, and safely retain existing data.
- `clarification.md#Frontend` → preserve existing UI patterns/locales and meet the agreed accessibility and responsive behavior for new user-facing workflows.
- `clarification.md#Downstream Usage Notes` → disabled external transactions and fiscal issuance; UI-reference gap does not block this non-visual scope.
- `project-profile.yaml#project` and `#assessment` → existing Burgerflow application and completion domains covered by REQ-001–REQ-012.

## Confirmed Product Constraints

- The deployment target is Docker on an own server; existing deployment, backup/restore, API-configuration, and test changes are to be preserved rather than duplicated or overwritten.
- There is one company with multiple branches. Existing branch-owned records must be retained and assigned to a valid branch during any data transition.
- No delivery, payment, or ERP provider has been selected. Their integration boundaries must be provider-neutral and must not perform external transactions or calls.
- Fiscal requirements are undefined. Provide only a disabled structural boundary; do not generate, transmit, authorize, or represent a fiscal document as issued.
- Preserve existing authentication, user-visible behavior, and endpoint contracts. Preserve unrelated worktree changes.
- No visual redesign is requested. The missing screenshot/reference gap does not block these product requirements.
- New user-facing flows must follow the existing design/component patterns, preserve existing locales, remain usable at the current responsive breakpoints, and meet the clarified WCAG 2.1 AA accessibility target.

## Scope Baseline

**Discovery method:** The approved user request, its confirmed clarification answers, and the project profile.
**In-scope capabilities:** Branch-aware operations; supplier and purchasing workflow; accounts payable; accounts receivable; reconciliation; provider-neutral disabled delivery/payment/ERP boundaries; disabled fiscal boundary; executive reporting/export; end-to-end validation.
**Out of scope:** Selecting or enabling providers; external service calls or transactions; credential collection/storage; fiscal document issuance; changing the deployment scaffolding already in progress; visual redesign.

## User Scenarios & Testing

### User Story 1 — Work safely across branches (Priority: P1)

As an authorized company user, I can select or view my branch’s operations without seeing or changing another branch’s records, while authorized company-wide views can aggregate branches.

**Independent test:** Create two branches and distinct records for each; verify branch-specific operations remain isolated and an authorized aggregate includes both.

**Acceptance scenarios:**

1. **Given** two active branches with separate business records, **when** a user operates in Branch A, **then** lists, details, totals, updates, and deletions are limited to Branch A’s records.
2. **Given** a Branch A user and a Branch B record identifier, **when** the user attempts to read or mutate that record, **then** the action is denied or returns not-found without disclosing or changing Branch B data.
3. **Given** an authorized company-wide user, **when** they request an aggregate view, **then** each eligible branch is included once and branch totals reconcile to the company total.
4. **Given** records created before branch support, **when** the branch-aware system is first used, **then** the records remain available under a valid designated branch, with no silent loss or duplicate records.

### User Story 2 — Purchase and receive supplies (Priority: P1)

As a branch operator, I can maintain supplier information and track a branch’s purchases through receipt, so procurement is attributable to the correct branch and supplier.

**Independent test:** Complete a purchase for one branch, record a partial then complete receipt, and verify status, quantities, and resulting payable information.

**Acceptance scenarios:**

1. **Given** an authorized user and an active supplier, **when** they create and submit a purchase containing one or more items, **then** the purchase records its supplier, branch, quantities, amounts, and current status.
2. **Given** a submitted purchase, **when** some or all ordered quantities are received, **then** received quantities and purchase status reflect the receipt without exceeding ordered quantities.
3. **Given** a purchase belonging to Branch A, **when** a Branch B user views branch-scoped purchasing, **then** that purchase is not visible or mutable from Branch B.
4. **Given** a supplier is no longer available for new purchases, **when** a user starts a purchase, **then** the supplier cannot be selected for new activity while historical purchases remain readable.

### User Story 3 — Track payables and receivables (Priority: P1)

As a finance user, I can record and monitor money owed by the business and money owed to it, by branch and due date, and record settlement progress.

**Independent test:** Create an AP item and an AR item for separate branches; record full and partial settlements and verify the resulting balances and statuses.

**Acceptance scenarios:**

1. **Given** an accepted purchase or supplier invoice for a branch, **when** its payable is recorded, **then** the amount, supplier, branch, due date, and outstanding balance are visible to authorized users.
2. **Given** an amount owed to the business for a branch, **when** a receivable is recorded, **then** its source/reference, amount, due date, branch, and outstanding balance are visible to authorized users.
3. **Given** an open payable or receivable, **when** a partial or full settlement is recorded, **then** the remaining balance and open/partial/settled status are correct.
4. **Given** a settlement larger than the outstanding amount, **when** it is submitted, **then** it is rejected and the balance is unchanged.
5. **Given** a payable or receivable due date has passed and a balance remains, **when** it is listed or reported, **then** it is identified as overdue without changing its amount.
6. **Given** an AP or AR item belongs to Branch A, **when** Branch B data is queried or changed, **then** the Branch A item is neither disclosed nor modified.

### User Story 4 — Reconcile settlements (Priority: P1)

As a finance user, I can match recorded settlements to payables or receivables and see what remains unmatched, without relying on an external provider.

**Independent test:** Record a local settlement, match it to an open item, and verify matched, partially matched, and unmatched balances.

**Acceptance scenarios:**

1. **Given** a branch-owned AP/AR item and one or more locally recorded settlement entries, **when** a valid settlement is matched, **then** the matched amount is reflected once in the outstanding balance and reconciliation status.
2. **Given** a partial settlement, **when** it is reconciled, **then** the remaining amount stays open and can be matched later.
3. **Given** an unmatched settlement, **when** the user reviews reconciliation, **then** it remains identifiable as unmatched and is not silently discarded or counted as settled.
4. **Given** a settlement or finance item belongs to another branch, **when** a user reconciles the current branch, **then** cross-branch matching is prevented.

### User Story 5 — Keep unselected integrations safely disabled (Priority: P1)

As an operator, I can see that delivery, payment, and ERP integration boundaries exist without risking an external transaction before a provider is selected and approved.

**Independent test:** Exercise each integration boundary in a test environment and verify it returns an explicit disabled/not-configured result without network traffic or credential requirements.

**Acceptance scenarios:**

1. **Given** delivery, payment, or ERP has no selected provider, **when** an operation would normally invoke that integration, **then** it is reported as disabled/not configured and no external request or transaction occurs.
2. **Given** an integration is disabled, **when** configuration, status, or error information is shown, **then** it does not expose credentials or imply that an external operation succeeded.
3. **Given** a user records local business data, **when** no provider is enabled, **then** the local record can be reviewed without falsely marking an external delivery, payment, or ERP transaction complete.

### User Story 6 — Keep the fiscal boundary non-issuing (Priority: P1)

As an operator, I can identify the fiscal integration boundary while avoiding invalid or accidental fiscal document issuance.

**Independent test:** Attempt a fiscal action and confirm it is explicitly unavailable, creates no issued document, and makes no external request.

**Acceptance scenarios:**

1. **Given** fiscal requirements and a fiscal provider are not configured, **when** any user requests fiscal issuance, **then** issuance is blocked with an explicit unavailable/disabled result.
2. **Given** a blocked fiscal action, **when** the user reviews fiscal records, **then** no document is represented as issued, authorized, transmitted, or valid.
3. **Given** a disabled fiscal boundary, **when** it is exercised in tests, **then** no external call or credential is required.

### User Story 7 — Review and export executive results (Priority: P2)

As an authorized company decision-maker, I can review financial summaries for a selected period and branch or for the company, then export the same result for offline review.

**Independent test:** Produce a report for one branch and for all branches over the same date range; compare visible totals with exported totals and underlying test data.

**Acceptance scenarios:**

1. **Given** business activity across branches, **when** an authorized user selects a branch and date range, **then** the report shows only that branch’s in-range revenue/sales, purchasing spend, open and overdue AP/AR, and reconciliation status totals.
2. **Given** an authorized company-wide view, **when** the user selects all branches, **then** the aggregate totals equal the sum of the included branches without duplication.
3. **Given** a displayed report, **when** the user exports it, **then** the export uses the same branch and date filters and its values match the displayed report.
4. **Given** a date range with no matching activity, **when** the report is requested, **then** it shows zero/empty values clearly and can still be exported without error.

### User Story 8 — Prove the principal end-to-end flows (Priority: P1)

As a product owner, I can verify the integrated workflows and existing application behavior before accepting completion.

**Independent test:** Run the end-to-end checks for procurement-to-payables, receivables-to-reconciliation, branch isolation, disabled integrations, fiscal blocking, and reporting/export.

**Acceptance scenarios:**

1. **Given** a purchase made by Branch A, **when** it is received, creates a payable, and is settled/reconciled, **then** each step remains linked to Branch A and the remaining balance is correct.
2. **Given** an in-scope sale or recorded receivable for Branch B, **when** settlement is recorded and reconciled, **then** the balance/status is correct and is isolated from Branch A.
3. **Given** the completed test dataset, **when** branch and company-wide reports are viewed and exported, **then** their values agree with the source records.
4. **Given** delivery/payment/ERP and fiscal boundaries remain disabled, **when** the suite exercises them, **then** no external calls or fiscal issuance occur.
5. **Given** existing workflows and pre-existing worktree changes, **when** the full validation is run, **then** no unrelated change is discarded and existing behavior remains covered by the project’s regression checks.

## Functional Requirements

- **REQ-001 — Company and branch scope:** The system MUST support one company with multiple branches and make the owning branch identifiable for every branch-owned operational, purchasing, finance, reconciliation, and reporting record.
- **REQ-002 — Branch isolation and aggregate access:** The system MUST scope branch-owned reads and writes to the selected/authorized branch; cross-branch access MUST be denied, and company-wide aggregation MUST be restricted to existing authorized access.
- **REQ-003 — Existing-data continuity:** The system MUST retain existing records during the transition to branch-aware operation, associate legacy branch-owned records with a valid designated branch, and preserve existing authentication and user-visible behavior.
- **REQ-004 — Supplier and purchasing workflow:** The system MUST let authorized users manage suppliers and track branch purchases through submission and partial/full receipt, preserving supplier, branch, ordered/received quantities, amounts, and status.
- **REQ-005 — Accounts payable:** The system MUST track supplier obligations by branch, due date, amount, outstanding balance, and settlement status, including overdue and partial settlement states.
- **REQ-006 — Accounts receivable:** The system MUST track amounts owed to the company by branch, due date, amount, outstanding balance, and settlement status, including overdue and partial settlement states.
- **REQ-007 — Reconciliation:** The system MUST allow local settlement entries to be matched to AP/AR balances, identify unmatched or partially matched amounts, prevent over-settlement and duplicate application, and maintain branch ownership.
- **REQ-008 — Disabled provider-neutral boundaries:** The system MUST expose provider-neutral delivery, payment, and ERP boundaries while no provider is selected, and MUST prevent outbound calls, transactions, credentials, or false success states.
- **REQ-009 — Disabled fiscal boundary:** The system MUST provide only a structural fiscal boundary while fiscal requirements remain undefined; it MUST prevent fiscal document issuance, transmission, authorization, or claims of issuance.
- **REQ-010 — Executive reporting and export:** The system MUST provide authorized branch-filtered and company-wide reports by date range covering sales/revenue, purchasing spend, AP/AR outstanding and overdue balances, and reconciliation status; exported values MUST match the displayed filters and totals.
- **REQ-011 — End-to-end and regression validation:** The system MUST pass focused and end-to-end tests for branch isolation, procurement-to-payables, receivables-to-reconciliation, reporting/export, and disabled integration/fiscal boundaries, as well as existing backend tests and frontend lint/build checks. Failures or environment-blocked checks MUST be reported explicitly and MUST NOT be represented as passes.
- **REQ-012 — Existing contracts and accessible UI:** The system MUST preserve existing endpoint contracts and behavior. New user-facing workflows MUST follow existing interface patterns and locales, work at existing responsive breakpoints, and meet WCAG 2.1 AA.

## Edge Cases

- A record references a branch that is inactive, missing, or outside the current user's authorized scope.
- Legacy records have no branch association before the first branch-aware operation.
- Partial receipts, partial settlements, repeated settlement submission, attempted over-receipt, or attempted over-settlement.
- Supplier is inactive while historical purchasing and payable records must remain available.
- A reconciliation entry is unmatched, partially matched, or presented for the wrong branch.
- A report has no rows, spans multiple branches, or includes boundary dates.
- Disabled integration/fiscal operations are requested repeatedly or with invalid configuration; none may cause outbound traffic or an apparent success.
- Docker runtime validation cannot run because Docker is unavailable; report this as blocked rather than inferring runtime success from build or test results.

## Key Entities

- **Company:** The single business tenant that owns branches and company-wide reporting scope.
- **Branch:** A company location that owns its operational and financial activity.
- **Supplier:** A business counterparty used for purchasing; assumed shared at company level.
- **Purchase:** A branch-owned supplier order with line quantities, amounts, and receipt progress.
- **Payable / Receivable:** A branch-owned amount owed by or to the company, with due date and settlement balance.
- **Settlement / Reconciliation:** A locally recorded movement and its match state against an AP/AR item.
- **Integration Boundary:** A delivery, payment, ERP, or fiscal capability whose operational state remains disabled until scope is approved.
- **Executive Report:** A date-range and branch-filtered view/export of operational and financial totals.

## Assumptions

- Suppliers are shared across the single company; purchases, receipts, payables, receivables, settlements, and reports are branch-owned.
- The default export format is CSV because no format was specified. The exported data must reflect the same authorization and filters as the report.
- Existing access-control rules continue to govern branch selection and company-wide reporting; this scope does not invent a new user-role model.
- Purchasing records may create or reference a payable when the business obligation is recorded; no automatic external payment is implied.
- Sales/revenue reporting and receivables use existing in-scope sales records where available; otherwise finance users can record receivables without asserting that a sale occurred.
- The current task assignment reports a 13/13 backend-test baseline before implementation. This is baseline context, not evidence that the final system has passed validation.
- The project profile contains no architecture research or knowledge graph; this specification intentionally defines product behavior, not technical design.

## Success Criteria

- **SC-001:** All existing branch-owned records remain retrievable after branch-aware enablement, and every such record is associated with a valid branch.
- **SC-002:** In branch-isolation tests, 100% of cross-branch read/write attempts are denied or concealed, and no record in another branch changes.
- **SC-003:** A representative purchase-to-payables-to-settlement flow completes with correct branch ownership, quantities, status, and remaining balance at every step.
- **SC-004:** A representative receivable-to-reconciliation flow correctly distinguishes open, partial, settled, overdue, and unmatched amounts.
- **SC-005:** Disabled delivery, payment, ERP, and fiscal operations produce zero outbound requests and zero external/fiscal transactions.
- **SC-006:** Branch and company-wide report totals match the corresponding underlying records; exported totals match the displayed report for identical filters.
- **SC-007:** Backend tests, frontend lint, and frontend build report zero failures; required end-to-end checks pass, or any unavailable runtime check is explicitly marked blocked with its reason.
- **SC-008:** Existing endpoint regression checks pass, and new user-facing workflows retain supported locales, work at existing responsive breakpoints, and pass applicable WCAG 2.1 AA checks.

## Acceptance and Blockers

The feature is accepted only when REQ-001 through REQ-012 have evidence and SC-001 through SC-008 are met. Do not treat disabled external or fiscal integrations as defects; enabling them requires separate provider selection, credentials/authorization, and fiscal requirements. Do not claim Docker runtime acceptance if Docker is unavailable. No specific UI redesign is part of this acceptance.
