## 2026-12-07T01:57:30Z — Architect (t1.1)
Architecture severity: keep HIGH release gates for branch isolation, legacy-data assignment, and financial integrity. Provider and fiscal execution are intentionally disabled; their safe structural boundaries still require verification. Docker runtime validation remains blocked if Docker is unavailable. See `.github/modernize/rearchitecture/artifacts/t1.1-architect.md`.

## 2026-12-07T02:01:30Z — Architect (t1.1.1)
Architecture decision: accepted implementation gaps are separated from external/fiscal/provider and Docker blockers; branch isolation is a release gate. See `.github/modernize/rearchitecture/artifacts/t1.1.1-architect.md`.

## 2026-12-07T02:09:15Z — Architect (t1.2)
Keep the existing modular monolith; resolve branch scope on the server and scope every branch-owned read/write. Do not claim multi-branch readiness until isolation tests pass and the deterministic “Unidade principal” mapping is operator-confirmed. Keep delivery/payment/ERP and fiscal operations disabled and fail-closed. Docker static validation and runtime remain blocked here. See `.github/modernize/rearchitecture/artifacts/t1.2-architect.md`.
