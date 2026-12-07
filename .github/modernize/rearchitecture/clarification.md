---
schema: clarification/v1
generated_at: "2026-12-07T01:25:53Z"
scope:
  - frontend
  - backend
  - generic
clarity_score: 0.82
rounds: 1
gaps:
  - id: F3
    resolution: blocking
  - id: F4
    resolution: default
  - id: F5
    resolution: default
  - id: F6
    resolution: default
  - id: F7
    resolution: default
  - id: F8
    resolution: default
  - id: F9
    resolution: default
  - id: F10
    resolution: default
  - id: B4
    resolution: default
  - id: B5
    resolution: default
  - id: G5
    resolution: default
blocking_gaps:
  - id: F3
    note: "No current-UI screenshots or reference URLs were provided. No visual rewrite was requested."
---

# Scenario Clarification

## Frontend

- **Target framework**: Keep current frontend framework
- **Component library**: Keep current component library
- **Screenshots**: Not provided; no visual rewrite requested
- **Design system**: Match existing UI and patterns (default)
- **Accessibility**: WCAG 2.1 AA (default)
- **Browser targets**: Modern evergreen browsers (default)
- **Responsive strategy**: Mobile-first with existing breakpoints (default)
- **i18n locales**: Preserve current locales (default)
- **State management**: Preserve existing pattern (default)
- **Routing**: Preserve existing framework routing / framework default (default)

## Backend

- **Target framework**: Keep current backend framework
- **API contract preservation**: Preserve existing endpoints, payloads, status codes, and behavior
- **Data migration strategy**: In-place migrations safe for existing data
- **Auth framework**: Preserve existing authentication mechanism (default)
- **SLA targets**: Match the current production baseline (default)

## Generic

- **Success definition**: Complete branch-aware data model, procurement/finance, provider-neutral disabled delivery/payment/ERP adapters, structural disabled fiscal boundary, reporting/export, and end-to-end validation. Preserve existing worktree changes and behavior; report implemented versus blocked exactly.
- **Out of scope**: External delivery, payment, ERP, or fiscal transactions; credentials; external service calls; real fiscal document issuance. Existing Compose, Dockerfiles, backup/restore scripts, root .gitignore, frontend API configuration, and test changes are preserved unless a conflict requires explicit coordination.
- **Existing test posture**: All existing tests must pass
- **Additional constraints**: Local Docker/own-server deployment; one company with multiple branches; delivery/payment/ERP providers remain disabled and provider-neutral; fiscal requirements are undefined, so only a structural boundary is in scope.

---

## Gaps & Defaults Applied

- id: F3
  resolution: blocking
  note: "No current-UI screenshots or reference URLs were provided. No visual rewrite was requested."
- id: F4
  resolution: default
  default_used: "match existing pixel-by-pixel"
- id: F5
  resolution: default
  default_used: "WCAG 2.1 AA"
- id: F6
  resolution: default
  default_used: "modern evergreen"
- id: F7
  resolution: default
  default_used: "mobile-first, existing breakpoints"
- id: F8
  resolution: default
  default_used: "preserve current locales"
- id: F9
  resolution: default
  default_used: "preserve existing pattern"
- id: F10
  resolution: default
  default_used: "framework default"
- id: B4
  resolution: default
  default_used: "preserve existing auth mechanism"
- id: B5
  resolution: default
  default_used: "match current production baseline"
- id: G5
  resolution: default
  default_used: "None beyond the decisions listed in this specification."

## Downstream Usage Notes

- The confirmed provider-neutral and fiscal boundaries remain resolved: no external provider is selected, no external transaction may execute, and no fiscal document may be issued.
- Docker runtime validation is blocked if Docker is unavailable; Compose/build artifacts must not be modified as part of clarification.
- Existing worktree changes must be preserved.
- `F3` is a blocking UI-reference gap, but no visual rewrite was requested. It should not block backend, branch-model, procurement/finance, adapter, reporting, or validation implementation.
