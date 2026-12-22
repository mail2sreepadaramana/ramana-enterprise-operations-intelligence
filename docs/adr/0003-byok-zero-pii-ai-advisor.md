# ADR-0003: Privacy-First BYOK AI Operations Advisor (Zero-PII Egress)

## Status
Accepted

## Context
Users want natural-language operational recommendations on bottlenecks without sending sensitive row-level event logs or PII to third-party servers.

## Decision
We added an optional Bring-Your-Own-Key (BYOK) Gemini advisor panel inside Process Mining. The API key stays strictly in client-side browser memory (`useState`), and only anonymized aggregate summary metrics (total cases, lead time, flow efficiency, top bottleneck) are sent.

## Consequences
- **Zero Server Storage:** No API keys or customer datasets touch any backend.
- **GDPR Compliance:** Row-level PII never leaves the user's browser.
- **Low Risk:** Keeps AI strictly advisory while core analytics remain deterministic.