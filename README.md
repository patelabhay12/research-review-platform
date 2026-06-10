# EasySLR Article Review Workspace

A web-based workspace for managing article screening and review workflows in **Systematic Literature Reviews (SLRs)**.

EasySLR helps research teams organize projects, import article datasets, review and categorize papers, track screening progress, and maintain an auditable review process through a clean and efficient interface.

---

## Overview

Systematic Literature Reviews often involve reviewing hundreds or thousands of research articles across multiple reviewers. EasySLR provides a centralized platform for managing this workflow by combining article management, review tracking, data validation, and activity logging into a single application.

The application supports organization-based collaboration, project management, article imports from PubMed datasets, reviewer workflows, and export functionality for downstream analysis.

---

## Features

### Authentication & Authorization

* Secure authentication using Auth.js (NextAuth)
* Organization-based access control
* Project-level authorization checks
* Role-based permissions for owners and reviewers
* Server-side protection of all sensitive operations

### Article Review Management

* Search, filter, and sort articles
* Review article metadata
* Update screening status
* Set article priority levels
* Manage article tags
* Add reviewer notes
* Bulk selection and bulk actions

### Article Review Workspace

* High-performance article table powered by TanStack Table
* Global search functionality
* Column-specific filtering
* Pagination support
* Quick review actions
* Responsive user experience

### Import Pipeline

* Import CSV and Excel files
* PubMed-compatible data import workflow
* Row-level validation using Zod
* Duplicate detection using PMID and DOI
* Import batch tracking
* Detailed error reporting

### Audit Trail

* Tracks important review actions
* Records who performed changes
* Maintains timestamps for accountability
* Provides historical visibility into review activity

### Export Functionality

* Export all project articles
* Export filtered results
* CSV format support

### Dashboard & Reporting

* Project statistics
* Review progress tracking
* Article status summaries
* Visual review metrics

---

## Technology Stack

| Category       | Technology                     |
| -------------- | ------------------------------ |
| Framework      | Next.js 15 (App Router)        |
| Language       | TypeScript                     |
| Database       | PostgreSQL                     |
| ORM            | Prisma                         |
| Authentication | Auth.js (NextAuth)             |
| UI             | React, Tailwind CSS, Shadcn UI |
| Tables         | TanStack Table                 |
| Validation     | Zod                            |
| Icons          | Lucide React                   |
| Testing        | Vitest                         |

---

# Getting Started

## Prerequisites

Before running the application locally, ensure the following software is installed:

### Node.js

Version 18 or later

Verify installation:

```bash
node -v
npm -v
```

### PostgreSQL

Ensure PostgreSQL is installed and running locally.

Verify installation:

```bash
psql --version
```

---

# Local Setup

Follow these steps to run the project locally.

## 1. Clone the Repository

```bash
git clone <repository-url>
cd research-review-platform
```

---

## 2. Install Dependencies

Install all required packages:

```bash
npm install
```

---

## 3. Create the Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE slrassignment;
```

You can use pgAdmin, DBeaver, TablePlus, or the PostgreSQL command line to create the database.

---

## 4. Configure Environment Variables

Create a `.env` file in the project root directory:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/slrassignment"
AUTH_SECRET="your-secret-key"
```

Replace the database credentials with your local PostgreSQL configuration.

### Generate an Auth Secret

You can generate a secure secret using:

```bash
openssl rand -base64 32
```

Copy the generated value into the `AUTH_SECRET` field.

---

## 5. Apply Database Schema

Create database tables using Prisma:

```bash
npx prisma migrate dev
```

Alternatively:

```bash
npx prisma db push
```

---

## 6. Seed Sample Data

Populate the database with sample organizations, projects, users, tags, and articles:

```bash
npx prisma db seed
```

The seed script creates:

* 1 Organization
* 2 Sample Projects
* Multiple Tags
* 25 Sample Articles
* Demo Users

### Demo Accounts

| Role     | Email                                               | Password    |
| -------- | --------------------------------------------------- | ----------- |
| Owner    | [owner@example.com](mailto:owner@example.com)       | password123 |
| Reviewer | [reviewer@example.com](mailto:reviewer@example.com) | password123 |

---

## 7. Start the Development Server

Run:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:3000
```

---

# Running Tests

Execute all unit tests:

```bash
npx vitest run
```

Run tests in watch mode:

```bash
npx vitest
```

---

# Project Structure

```text
src/
├── app/
│   ├── actions/
│   │   ├── article.ts
│   │   └── import.ts
│   ├── api/
│   │   ├── auth/
│   │   └── export/
│   └── dashboard/
│       └── projects/[projectId]/
│           ├── articles/page.tsx
│           └── import/page.tsx
│
├── components/
│   ├── article-table.tsx
│   ├── review-chart.tsx
│   ├── sidebar.tsx
│   └── ui/
│
└── lib/
    ├── auth.ts
    ├── prisma.ts
    ├── dal.ts
    ├── schemas/
    │   ├── article.schema.ts
    │   └── index.ts
    ├── services/
    │   ├── article.service.ts
    │   ├── import.service.ts
    │   └── index.ts
    └── types/
        ├── result.ts
        └── index.ts
```

---

# Architecture Decisions

## Next.js App Router

The project is built using the Next.js App Router to leverage modern server-first rendering patterns and simplified data fetching.

## Server Actions

Mutations such as article updates and imports are implemented using Server Actions instead of traditional REST endpoints.

Benefits include:

* End-to-end type safety
* Reduced client-side boilerplate
* Simpler data flow
* Better integration with React Server Components

## Data Access Layer (DAL)

Authorization logic is centralized within `lib/dal.ts`.

Functions such as `requireProjectAccess()` ensure that users can only access projects and resources they are authorized to view.

This approach prevents authorization logic from being duplicated across the application.

## Service Layer

Business logic is separated into dedicated service modules.

Examples include:

* Article management
* Import processing
* Audit logging

This separation improves maintainability and testability.

## Validation Strategy

All imported records are validated using Zod schemas before any database operation occurs.

This prevents invalid data from entering the system and provides detailed feedback during imports.

## Optimistic UI Updates

Common review actions such as status changes and priority updates are reflected immediately in the interface while the server action completes in the background.

This creates a more responsive user experience.

---

# Import Validation Rules

The import workflow is designed to maintain data quality while processing large article datasets.

### Required Fields

Every imported article must contain:

* A Title
* At least one identifier:

  * PMID
  * DOI

### Duplicate Detection

Articles are considered duplicates when:

* PMID already exists within the project
* DOI already exists within the project

Duplicate records are skipped automatically.

### Error Tracking

Import failures are recorded in:

* ImportBatch
* ImportError

This allows users to review exactly which rows failed validation and why.

---

# Security Considerations

The application uses multiple layers of protection:

* Authentication via Auth.js
* Server-side authorization checks
* Protected server actions
* Centralized access validation
* Project-level permission enforcement

Sensitive operations never rely solely on client-side validation.

---

# Assumptions & Tradeoffs

## Assumptions
* **Data Format:** The system assumes imported data follows standard PubMed export conventions or standard Excel columns. We assume the presence of either a PMID or DOI for identifying unique records.
* **Scale:** We assume projects will have thousands of articles, not millions, meaning pagination and basic filtering in PostgreSQL are sufficient for now without needing Elasticsearch or a dedicated search indexing engine.

## Tradeoffs
* **Next.js Server Actions vs API Routes:** Used Server Actions for faster development and tighter type safety with React components, trading off REST API reusability for external clients.
* **Duplicate Handling Strategy:** We chose strict rejection of duplicates (skipping them) over "upserting" or merging records. This tradeoff ensures user notes and review statuses are never accidentally overwritten by a re-import.

---

# AI Usage Policy

This project was developed with the assistance of AI tools in alignment with the assignment guidelines.

* **Tools Used:** Claude 3.5 and GitHub Copilot.
* **Assisted Areas:** Initial scaffolding of Prisma schema, generating Tailwind classes for the article table, and researching Next.js 15 Server Action patterns.
* **Personal Verification:** All database constraint logic, organization/project authorization boundaries, and Zod schema refinements were manually verified and tested via integration scripts and unit tests.
---

# Time Spent

* **Approximate Time Spent:** 10 hours
* **Breakdown:** 
  - Schema & Auth Setup: 2h
  - Service Layer & Import Pipeline: 4h
  - UI/UX & Data Table: 3h
  - Testing & Polish: 1h

---

# Future Improvements

Potential enhancements include:

* Multi-reviewer conflict resolution
* Review assignment workflows
* Saved filters and custom views
* Full-text article management
* Advanced analytics dashboard
* Email notifications
* Reviewer workload balancing

