# Enterprise Operations Intelligence Platform (EOIP)

[![Deploy EOIP to GitHub Pages](https://github.com/mail2sreepadaramana/ramana-enterprise-operations-intelligence/actions/workflows/deploy.yml/badge.svg)](https://github.com/mail2sreepadaramana/ramana-enterprise-operations-intelligence/actions/workflows/deploy.yml) [![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/) [![Tests](https://img.shields.io/badge/Vitest-10%2F10%20Passing-emerald.svg)](https://vitest.dev/) [![Privacy](https://img.shields.io/badge/GDPR-Client--Side%20%2B%20BYOK-16a34a.svg)](docs/adr/0003-byok-zero-pii-ai-advisor.md) [![License Safety](https://img.shields.io/badge/Engine-Custom%20TS%20(No%20AGPL--3.0)-orange.svg)](docs/adr/0001-custom-ts-process-mining-engine.md)

A compliance-ready, browser-native Enterprise Operations Intelligence Platform built for **EuroShade Manufacturing GmbH** (synthetic dataset). Features a 100% independent TypeScript process mining engine, deterministic 3-way invoice matching engine, interactive automation ROI simulation, and privacy-first BYOK Gemini AI advisory.

**Live Demo:** https://mail2sreepadaramana.github.io/ramana-enterprise-operations-intelligence/

## Preview
![EOIP Process Mining & Dashboard](docs/screenshot.JPG)
![EOIP 3-Way Invoice Matching Queue](docs/screenshot-1.JPG)

## Core Modules
1. **Operations Overview** - Executive KPIs and throughput snapshot.
2. **Invoice Queue** - Deterministic 3-way matching engine (`packages/invoice-matching/matcher.ts`: PO vs. GR vs. Invoice, price tolerance, missing GR, currency mismatch).
3. **Procurement & POs** - Purchase order tracking and vendor variance.
4. **Finance Variance** - Budget vs. actual discrepancy analysis.
5. **Process Mining** - Client-side CSV upload, bottleneck analyzer, flow efficiency, and BYOK Gemini AI Operations Advisor (API key sent via `x-goog-api-key` header, held strictly in browser memory).
6. **Automation ROI** - Interactive simulator separating Capacity Released from Cash-Releasing Savings.
7. **Audit & Governance** - Simulated / self-assessed EU AI Act risk classification and GDPR reference controls *(demonstration controls, not third-party legal certification)*.

## Architecture Decision Records (ADRs)
- [ADR-0001: Custom TypeScript Process Mining Engine](docs/adr/0001-custom-ts-process-mining-engine.md)
- [ADR-0002: Deterministic Rule Engine for 3-Way Invoice Matching](docs/adr/0002-deterministic-three-way-matching.md)
- [ADR-0003: Privacy-First BYOK AI Operations Advisor](docs/adr/0003-byok-zero-pii-ai-advisor.md)

## Automated Verification & CI/CD
- **Unit Tests:** 10/10 passing across `packages/process-intelligence/analyzer.test.ts` (5 tests) and `packages/invoice-matching/matcher.test.ts` (5 tests).
- **Strict Type Check:** `npx tsc --noEmit` and `npx vitest run` are enforced in GitHub Actions prior to every deployment.

## Local Development & Testing
- Run tests: `npx vitest run`
- Start dev server: `cd apps/web && npm install && npm run dev`
- Build: `npm run build`

