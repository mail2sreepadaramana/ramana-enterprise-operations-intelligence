# ADR-0001: Custom TypeScript Process Mining Engine (Avoiding AGPL-3.0)

## Status
Accepted

## Context
Enterprise process mining typically relies on Python libraries such as PM4Py, which is licensed under AGPL-3.0. Using AGPL-3.0 introduces copyleft obligations that can block commercial SaaS distribution or require proprietary code disclosure. Additionally, running Python backends increases hosting cost and introduces server-side data transfer risks under GDPR.

## Decision
We implemented a 100% independent, zero-dependency TypeScript process intelligence engine (`packages/process-intelligence/`) that executes directly in the browser.

## Consequences
- **License Safety:** Zero AGPL-3.0 or copyleft exposure.
- **GDPR Privacy:** Event logs are processed entirely client-side (zero data egress).
- **Performance:** Instant interactive analysis for mid-sized enterprise CSV logs without backend latency.