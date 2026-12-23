# Ticket QR Code Generator Worker

Architecture-first deliverable for a floor-staff ticket QR code workflow.

## Scope

This repository intentionally contains planning artifacts only. No production feature code is included yet. The implementation should begin with the tests described in `tests/ACCEPTANCE_TEST_PLAN.md`, followed by the smallest implementation needed to make those tests pass.

## Deliverables

- `docs/ARCHITECTURE.md`: system boundaries, reliability, accessibility, security, and operational decisions.
- `docs/ERD.mmd`: Mermaid entity-relationship diagram.
- `docs/API_CONTRACTS.md`: versioned HTTP API contracts and error format.
- `tests/ACCEPTANCE_TEST_PLAN.md`: TDD-first test scenarios for happy and unhappy paths.
- `PROMPTS.md`: prompt traceability log for the AI-assisted workflow.

## Design constraints

- Monochromatic corporate visual language.
- Spacing tokens based on 16px and 32px increments.
- No unapproved hex colors.
- Keyboard-first interaction and semantic labels.
- Offline-tolerant request handling with visible loading and retry states.
- No real credentials or personal data in source control.

## Suggested implementation baseline

- TypeScript web client with Jest or Vitest.
- PostgreSQL-compatible relational database.
- REST API under `/api/v1`.
- QR payloads contain opaque ticket identifiers, never sensitive staff or customer data.

## Definition of done

1. Architecture and contracts reviewed.
2. Tests written first and initially failing for the right reasons.
3. Implementation makes the tests pass.
4. Linting has zero warnings.
5. Accessibility is validated with automated and manual keyboard checks.
6. Offline, retry, validation, empty-state, and loading behavior are verified.
7. `PROMPTS.md` is kept current with the exact prompts used.
