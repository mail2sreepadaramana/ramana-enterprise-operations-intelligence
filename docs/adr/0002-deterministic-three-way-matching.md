# ADR-0002: Deterministic Rule Engine for 3-Way Invoice Matching

## Status
Accepted

## Context
In financial operations and under EU AI Act compliance frameworks, fully opaque LLM-based decisions for invoice approvals introduce auditability risks and non-deterministic variance.

## Decision
All 3-way matching (Purchase Order vs. Goods Receipt vs. Invoice) in EOIP uses a strictly deterministic, rule-based TypeScript engine with explicit tolerance thresholds and traceable audit flags.

## Consequences
- **Auditability:** 100% reproducible match outcomes suitable for finance audits.
- **EU AI Act Alignment:** Reduces risk classification by keeping core financial gatekeeping deterministic and human-verifiable.