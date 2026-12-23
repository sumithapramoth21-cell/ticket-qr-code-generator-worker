# Prompt Traceability Log

## Project

Ticket QR Code Generator Worker

## Purpose

This log records the prompts used to guide an AI-assisted, test-driven implementation. Keep the entries exact as the project evolves. The current repository is architecture-only, so implementation prompts are staged for the next phase rather than claiming work that has not happened.

## Prompt sequence

### 1. Architecture and constraints

> Using the provided Ticket QR Code Generator Worker requirements, produce an architecture plan only. Do not write feature code. Define actors, system boundaries, reliability behavior for intermittent connectivity, accessibility requirements, security boundaries, monochromatic design tokens, observability behavior, and unresolved implementation decisions.

### 2. Database schema and ERD

> Draft a definitive PostgreSQL-compatible relational schema for staff users, tickets, ticket events, and idempotency keys. Use UUID primary keys, UTC timestamps, uniqueness constraints, and an append-only audit trail. Then express the relationships as Mermaid ERD syntax. Do not include credentials, personal data, or feature implementation code.

### 3. API contracts

> Define versioned REST API contracts for listing tickets, creating a ticket with an Idempotency-Key header, reading a ticket, validating a QR payload, revoking a ticket, and health/readiness checks. Include request bodies, success responses, validation errors, idempotency conflict behavior, and safe error handling. Do not implement the API.

### 4. Test-first plan

> Convert the acceptance criteria and non-functional requirements into a Jest or Vitest test plan. Cover happy path, empty states, loading, slow and offline connectivity, malformed input, field-level errors, duplicate submission, idempotency, XSS sanitization, analytics logging, keyboard navigation, and accessibility. Tests must be written before implementation and must fail for the right reason initially.

### 5. Implementation phase prompt, to use after tests exist

> The tests are now written and failing. Implement only the smallest production changes required to make them pass. Preserve the API contracts and database boundaries. Do not remove or weaken tests. Keep user input sanitized before state storage, preserve offline retry semantics, log the exact analytics message only after confirmed success, use semantic controls and centralized monochromatic design tokens, and run linting with zero warnings.

### 6. Debugging loop prompt

> That approach caused an error. Let's revert and try a different method. First explain the failing test or runtime error, then propose a minimal change that preserves the acceptance criteria. Do not rewrite unrelated files or weaken the test suite.

## Traceability rules

- Add each successful prompt verbatim as it is used.
- Record the resulting files and test command after each implementation iteration.
- Never record secrets, access tokens, or real personal data.
- Do not claim tests passed until the command output confirms it.
