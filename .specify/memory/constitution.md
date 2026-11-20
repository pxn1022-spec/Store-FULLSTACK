<!-- Sync Impact Report
Version change: unresolved scaffold -> 1.0.0 (initial project constitution)
Modified principles: scaffold placeholders -> I. Stack and Boundaries; II. Modular Backend; III. Data Integrity and Security; IV. Frontend and API Contracts; V. Simplicity and Maintainability
Added sections: Technology and Security Constraints; Development Workflow and Quality Gates
Removed sections: none
Follow-up TODOs: Confirm the original ratification date.
-->

# Project2 Fullstack Constitution

## Core Principles

### I. Stack and Boundaries
The frontend MUST use the existing Next.js App Router, React, and TypeScript stack in `front-end`. The backend MUST use NestJS and TypeScript in `back-end`. Persistence MUST use the existing Prisma schema and MariaDB adapter. New dependencies or replacement frameworks require a documented need because separate apps and the current runtime shape are the project baseline.

### II. Modular Backend
Backend features MUST remain organized as NestJS modules by domain, following the existing auth, cart, orders, products, and user modules. Controllers handle HTTP boundaries, services own business rules, and Prisma access stays behind the existing persistence service or a clearly scoped provider. Cross-feature behavior MUST use module/provider contracts instead of duplicating business rules.

### III. Data Integrity and Security
All writes MUST preserve database relations and constraints defined in the Prisma schema. Validate and normalize untrusted request data at the API boundary. Protected operations MUST derive identity from the authenticated principal, enforce ownership, and never trust client-supplied user identifiers. Passwords and refresh tokens MUST not be stored or logged in plaintext; secrets and database credentials MUST come from configuration, not source code.

### IV. Frontend and API Contracts
Frontend routes MUST follow the Next.js App Router under `front-end/app`; reusable UI belongs in components, shared state in context or hooks, and API access in the existing `lib` clients. API request and response shapes MUST be represented by TypeScript types and kept aligned with backend behavior. Loading, empty, validation-error, and failure states MUST be handled for user-facing asynchronous flows.

### V. Simplicity and Maintainability
Prefer existing platform features, dependencies, and project patterns. Add the smallest implementation that satisfies the requirement; avoid duplicate clients, speculative abstractions, and unrelated refactors. Keep TypeScript checks, lint configuration, and formatting conventions for the affected app intact. Non-trivial business rules MUST have focused automated coverage.

## Technology and Security Constraints

The project consists of independent frontend and backend Node.js applications rather than a shared package workspace. The frontend uses Next.js 16, React 19, TypeScript, Tailwind CSS 4, and the existing component and styling libraries. The backend uses NestJS 11, Prisma 7, MariaDB/MySQL, and class-validator/class-transformer where DTO validation is needed. Preserve the existing application boundary and database model unless a feature requires a reviewed change.

Authentication uses the existing Passport/JWT approach. Authorization MUST be checked server-side on every protected operation. Database mutations involving multiple related records MUST use a transaction when partial completion could leave inconsistent state. API errors MUST not expose credentials, token material, or internal stack traces.

## Development Workflow and Quality Gates

Keep changes within the affected app and its feature module. For backend changes, add or update focused Jest unit or end-to-end coverage for changed behavior; for frontend behavior changes, add coverage when the established project setup supports it, and run the available typecheck and lint commands for the affected app. Build the affected app when changes can affect compilation or framework integration. Report checks that could not be run and why. Review API and schema changes for frontend callers and existing data compatibility before completion.

## Governance

This constitution governs project implementation alongside the more specific instructions in repository `AGENTS.md` files. Amendments MUST update this document, explain the version change, and preserve a dated record of the amendment. Use semantic versioning: MAJOR for incompatible governance changes, MINOR for new or materially expanded principles, and PATCH for clarifications that do not change obligations. Contributors and reviewers MUST check changes against these principles and resolve any conflict before merging. More specific repository guidance may add constraints but MUST NOT weaken security, data integrity, or API validation requirements stated here.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): confirm original adoption date | **Last Amended**: 2026-11-20
