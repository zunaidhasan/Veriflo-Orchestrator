# Veriflo Orchestrator

Veriflo Orchestrator is a Next-generation AI operating system for home-care agencies, designed to automate the intake pipeline while hard-locking regulatory compliance at the database edge.

Stop chasing physician signatures, eliminate administrative leaks, and secure clear billing before care begins.

## Core Pillars & Functional Scope

### 1. SaaS Multi-Tenant Architecture & Data Isolation
* **PostgreSQL Row-Level Security (RLS)**: Uses a software-isolated database model. Agency datasets are completely segmented at the SQL query level using tenant identification context functions. No cross-talk or leakage is possible.
* **RLS Policies Enforced**:
  - `tenants`: Isolated tenant metadata records.
  - `profiles`: Segmented coordinator/owner user accounts.
  - `compliance_rules`: Custom payer schedules and limits per agency.
  - `patients`: Isolated electronic Protected Health Information (ePHI).
  - `care_plans`: Secured CMS-485 forms & hour allocations.
  - `audit_logs`: HIPAA-compliant audit log captures.

### 2. Intelligent Payer Rules Engine
* **Dynamic Validation**: Evaluates care plan hours and ICD-10 diagnosis check codes against tenant-specific overriding compliance rules in real-time.
* **Exception Flags**: Blocks compliance anomalies instantly at ingestion, displaying warning overlays and locking outbound claim files.

### 3. Closed-Loop Signature Pipeline
* **Autonomous Tracking**: Generates CMS-485 Plan of Care documents, triggers mock fax integrations to physicians, and updates status values securely when signatures are processed.

### 4. Interactive Simulation Suite
* **Voice Intake Simulator**: Transcribes mock inbound voice calls, parsing structured JSON formats to push new patient records directly onto the workspace.
* **Billing Tier Restriction Gate**: Restricts ingestion and integration capabilities based on simulated Stripe plans:
  - **Free Prototype**: Capped at 3 patients, manual e-faxes blocked, webhook logging is locked.
  - **Growth**: High quota, automated faxes, active call streams.
  - **Enterprise**: Unlimited intakes, custom rule overrides, compliance audits exports.
* **HIPAA Audit Log Monitor**: Real-time logging of Protected Health Information (PHI) access events, rendering interactive data views reactively.

---

## Technical Stack
* **Framework**: Next.js 16 (App Router)
* **Language**: TypeScript
* **Styling**: Tailwind CSS
* **Icons**: Lucide React
* **State Management**: React context (`saas-context.tsx`) simulating PostgreSQL/Supabase database tables.

---

## Getting Started

### Installation
Install the project dependencies:
```bash
npm install
```

### Run the Development Server
Launch the local Turbopack development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the interactive application.

### Build Verification
Compile the application code for production:
```bash
npm run build
```

---

## Agent Steering (Ponytail Rules)
This repository is pre-configured with **Ponytail mode** (lazy senior developer guidelines) to enforce lean, abstraction-free code additions. The rules are active in:
* `AGENTS.md`
* `.agents/rules/ponytail.md`
