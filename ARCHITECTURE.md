# The Ledger — Personal ERP
### System Architecture & Product Overview

Prepared for client review · v0.1 (demo build) · July 2026

---

## 1. What this is

A single, private dashboard that consolidates every piece of personal "life admin" —
identity documents, finances, passwords, health, home, devices, travel, and daily
tasks — into one structured system, with an AI agent layered on top to triage,
remind, and automate the busywork.

This package contains a **working front-end demo** (15 fully functional modules,
seeded with sample data) plus the **full architecture** for all 65 scoped modules,
so the complete system shape is visible even where a module is still "planned."

---

## 2. Module map

| # | Category | Modules in this phase | Status |
|---|----------|----------------------|--------|
| A | Identity & Legal | Identity Documents, Residency/Visa Docs, Will & POA, Ownership & Title Docs | 3 live / 1 planned |
| B | Financial & Payments | Bank Accounts, Bills & Subscriptions, Investments, Loans, Tax & Returns | 2 live / 3 planned |
| C | Passwords & Secrets | Digital Wallet & Keys, API Keys & Certificates | 1 live / 1 planned |
| D | Health & Personal | Weight & BMI Tracker, Health Reports, Medical Appointments | 1 live / 2 planned |
| E | Home & Assets | Home Inventory, Home Plants, Appliances & Warranties | 2 live / 1 planned |
| F | Electronic Devices | Device Inventory (serials, warranty, backups) | 1 live |
| G | Vehicles & Travel | Travel Planner & Itinerary, Vehicle Registry, Frequent Flyer | 1 live / 2 planned |
| H | Business & Corporate | Company Registry, Board Minutes, Business Finance | 3 planned |
| I | Tasks, Calendar & Growth | To-Do List, Calendar & Events, Library, Upskill Progress | 4 live |
| J | Communication | Email Integration, Contacts/CRM | 2 planned |
| K | Compliance & Reporting | Reports & Dashboards, Filing Tracker | 2 planned |
| ★ | AI Executive Assistant | Single agent, hooked into every module | Scoped (interactive preview) |

**Live in this demo:** 15 modules with full add / edit / delete, seeded with
realistic sample records, so the interaction pattern can be evaluated end-to-end.
**Planned modules** appear in the navigation and open a "scoped" placeholder —
this is deliberate, so the client sees the full intended footprint of the system,
not just what shipped first.

---

## 3. System architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser / App)                       │
│                                                                        │
│   ┌────────────┐   ┌────────────────┐   ┌────────────────────────┐  │
│   │  Sidebar /  │   │  Module Engine  │   │   AI Assistant Panel   │  │
│   │  Router     │──▶│  (generic CRUD  │──▶│   (agent orchestration │  │
│   │             │   │   per register) │   │   + approval gate)     │  │
│   └────────────┘   └────────────────┘   └────────────────────────┘  │
│           │                  │                        │              │
│           ▼                  ▼                        ▼              │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │           Local state cache (fast, offline-first)             │  │
│   └──────────────────────────────────────────────────────────────┘  │
└──────────────────────────────┬───────────────────────────────────────┘
                                │  HTTPS (TLS 1.3)
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                              API LAYER                                │
│         Auth & Session · Rate Limiting · Request Validation           │
└───────┬───────────────┬───────────────┬───────────────┬──────────────┘
        ▼               ▼               ▼               ▼
 ┌─────────────┐ ┌─────────────┐ ┌──────────────┐ ┌──────────────────┐
 │  Core / Data │ │  Documents   │ │  Secrets Vault│ │  Integrations     │
 │  Service     │ │  Store (OCR, │ │  (envelope     │ │  Hub — bank feeds,│
 │  (records,   │ │  versioning) │ │  encryption,   │ │  email, calendar, │
 │  audit log)  │ │              │ │  HSM-backed)   │ │  cloud storage    │
 └──────┬───────┘ └──────┬───────┘ └──────┬────────┘ └─────────┬─────────┘
        │                │                │                    │
        ▼                ▼                ▼                    ▼
 ┌──────────────────────────────────────────────────────────────────────┐
 │        Encrypted Data Layer — Postgres (records) + S3-compatible      │
 │        object storage (documents/photos) + Redis (session/cache)      │
 └──────────────────────────────────────────────────────────────────────┘
                                │
                                ▼
                  ┌───────────────────────────┐
                  │   AI Executive Assistant    │
                  │   (LLM orchestration layer, │
                  │   reads via API only, never │
                  │   direct DB access)          │
                  └───────────────────────────┘
```

**This demo package** implements the top box only (client-side, static
HTML/CSS/JS, `localStorage` in place of the API layer) so the interaction
design and information architecture can be reviewed before backend investment.

---

## 4. Tech stack

| Layer | This demo | Recommended for production |
|---|---|---|
| Front end | Vanilla HTML/CSS/JS (zero build step, portable) | React or Vue, same design system |
| State / data | Browser `localStorage`, seeded sample data | Postgres + Redis cache |
| Documents | — | S3-compatible object storage + OCR pipeline |
| Auth | — | OAuth2 / passkeys + MFA, short-lived JWT sessions |
| Secrets module | Client-side masking only | Envelope encryption, HSM-backed key management |
| AI Assistant | Static preview of planned capabilities | LLM orchestration service, function-calling into module APIs, human-approval gate on any write/financial action |
| Hosting | Static file hosting (this zip) | Containerised API + managed Postgres, CDN for front end |

---

## 5. Security & privacy model

- **Zero server dependency in this demo** — all data lives only in the
  reviewer's browser (`localStorage`); nothing leaves the device.
- **Masking by default** for sensitive fields (bank account numbers, wallet
  addresses) — hidden until explicitly revealed, mirroring how the production
  Secrets module would behave.
- **Production plan:** encryption at rest and in transit, envelope encryption
  for the Secrets & Digital Wallet module, role-based access, full audit
  logging of every read/write, and an approval gate before the AI Assistant
  can take any action touching money, identity documents, or legal records.

---

## 6. Data model pattern

Every module is a **register** — a named table of records with a fixed
schema (fields, types, options) and a status of `active` or `planned`. This
is deliberate: it means new modules (e.g. Vehicle Registry, Company Registry)
can be added by declaring a schema, not by writing new UI — the same
add/edit/delete engine renders every register. This keeps the 65-module
scope maintainable as a single system rather than 65 bespoke screens.

---

## 7. Roadmap

| Phase | Scope |
|---|---|
| **Phase 1 — this demo** | Front-end shell, 15 live modules, full navigation and architecture for all 65 modules |
| **Phase 2** | Backend API, authentication, real persistence (Postgres), remaining Financial/Business/Compliance modules |
| **Phase 3** | Document store with OCR, Secrets vault with proper encryption, integrations hub (bank feeds, email ingestion, cloud storage connectors) |
| **Phase 4** | AI Executive Assistant — live agent with approval-gated actions and full audit trail |

---

## 8. What's in this zip

```
personal-erp-dashboard/
├── index.html          — app shell
├── styles.css           — design system (tokens, layout, components)
├── app.js                — module registry, router, CRUD engine
└── ARCHITECTURE.md       — this document
```

**To run:** open `index.html` in any modern browser — no install, no server,
no internet connection required. Sample data is pre-seeded; every "Live"
module supports Add / Edit / Remove and persists to the browser between
sessions.
