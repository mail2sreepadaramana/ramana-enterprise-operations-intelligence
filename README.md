# Enterprise Operations Intelligence Platform (EOIP)

A deterministic, compliance-ready operations analytics platform built for **EuroShade Manufacturing GmbH** (synthetic case study).

## Key Features
- **Operations Overview**: Executive KPIs and priority exception queue.
- **Invoice Queue**: Deterministic 3-way matching (PO vs Goods Receipt vs Invoice) with interactive Approve/Hold actions.
- **Procurement & POs**: Supplier on-time delivery and open purchase order tracking.
- **Finance Variance**: Unit price and quantity variance exposure breakdown.
- **Process Mining**: 100% independent TypeScript engine (MIT-friendly, no AGPL-3.0 PM4Py dependency) with **CSV Upload**, wait-time bottleneck detection, and flow efficiency metrics.
- **Automation ROI**: Interactive simulator separating **Capacity Released** vs **Cash-Releasing Savings**.
- **Audit & Governance**: EU AI Act risk classification (Minimal/Limited), GDPR minimization checks, and human oversight logs.

## Tech Stack
- React, TypeScript (strict: true), Vite, Tailwind CSS v4
- Independent TypeScript Process Intelligence Engine (packages/process-intelligence/)
