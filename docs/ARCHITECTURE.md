# Architecture: Ticket QR Code Generator Worker

## 1. Problem and outcome

Floor staff currently depend on paper and spreadsheets to manage ticket QR codes. The proposed worker provides a fast, consistent interface for creating, viewing, and validating tickets while preserving an auditable record in a relational database.

This is an architecture deliverable. Feature code is intentionally excluded.

## 2. Actors

- **Floor staff**: create a ticket and display or print its QR code.
- **Manager**: review ticket history and operational status.
- **System**: issue opaque identifiers, generate QR payloads, validate inputs, and record audit events.

## 3. System boundaries

### Client

- Responsive, keyboard-navigable worker interface.
- Form validation before submission.
- Sanitization of user-controlled text before it enters application state.
- Loading, empty, offline, retry, success, and error states.
- Local retry queue for safe idempotent requests when connectivity is intermittent.

### API

- REST API versioned under `/api/v1`.
- JSON request and response bodies.
- Idempotency keys for ticket creation.
- Structured error responses with field-level validation details.
- Server-side validation and sanitization remain mandatory even when the client validates.

### Database

- PostgreSQL-compatible relational database.
- UUID primary keys.
- UTC timestamps.
- Unique ticket number and idempotency key constraints.
- Append-only audit events for important state changes.

## 4. Core workflow

1. Staff opens the worker interface.
2. The client loads the current ticket list or shows a clear empty state.
3. Staff enters the minimum ticket data.
4. Client sanitizes display text and validates required fields.
5. Client sends a request with an idempotency key.
6. API validates again, creates the ticket, and returns an opaque QR payload.
7. Client renders the QR code and logs the required simulated analytics message.
8. If the network fails, the UI keeps the form data, shows a retry state, and prevents duplicate creation through the idempotency key.

## 5. Connectivity strategy

- Show a visible loading indicator for every asynchronous operation.
- Use request timeouts and abortable requests.
- Detect offline and online transitions with a non-blocking status banner.
- Retry only safe requests automatically, with bounded exponential backoff.
- Queue ticket creation locally only after assigning an idempotency key.
- Never claim a ticket was created until the server confirms it.
- If a retry result is unknown, query the idempotency key before creating again.
- Preserve unsent form data in memory and optionally local storage only after a privacy review.

## 6. Validation and security

- Required fields: `ticketType`, `quantity`, and `issuedAt`.
- `ticketType` is an allowlisted value, not arbitrary HTML.
- `quantity` is an integer in the range 1 to 100.
- `issuedAt` must be a valid ISO-8601 timestamp and normalized to UTC.
- Free-text notes, if enabled, are length-limited and sanitized before state storage and output encoding.
- QR payloads contain only an opaque ticket ID and versioned signature reference.
- Do not place names, phone numbers, secrets, or credentials inside QR payloads.
- Apply authentication and authorization at the API boundary in the implementation phase.

## 7. Accessibility target

The acceptance target is 100% Lighthouse accessibility for the implemented interface, plus manual checks:

- Every input has a visible label and programmatic accessible name.
- Validation errors are associated with fields using `aria-describedby` and announced through an accessible status region.
- Loading state uses `aria-busy` and a meaningful status message.
- Buttons are native controls with visible focus indicators.
- All workflows work without a pointer.
- Color is never the only way to communicate an error or state.
- Empty, offline, and error messages are understandable without visual context.

## 8. Monochromatic design system

Use semantic design tokens rather than ad hoc colors. The implementation should define approved neutral tokens centrally and should not introduce rogue hex values.

- Spacing: 16px base, 32px section rhythm, with smaller values only for compact control internals.
- Consistent field heights, border radius, focus treatment, and typography scale.
- Primary actions have one consistent visual treatment.
- Error and status states use approved monochromatic contrast treatments plus text and icons.

## 9. Observability

After a confirmed primary action, write exactly:

`[Analytics] User interacted with Ticket QR Code Generator Worker`

This is a simulation only. It must not contain personally identifiable information or secrets. Production analytics should later use an approved telemetry boundary rather than direct console logging.

## 10. Failure behavior

| Failure | Required behavior |
|---|---|
| Empty list or search | Show `No data found` with a useful next action. |
| Slow request | Show a visible loading indicator and keep controls understandable. |
| Offline before submit | Show offline status, preserve entered values, and offer retry. |
| Timeout or uncertain response | Query by idempotency key before retrying creation. |
| Missing or malformed input | Block submission, mark the field in red and text, and announce the error. |
| Server validation error | Map field errors to fields and show a summary. |
| Unexpected server error | Show a safe, retryable message without stack traces. |
| Duplicate submit | Disable or guard the action and rely on idempotency. |

## 11. Open decisions for implementation review

- Authentication provider and staff role model.
- Retention period for ticket and audit data.
- Whether local persistence is permitted for the client's privacy policy.
- QR encoding library and rendering/printing requirements.
- Deployment target, database hosting, backups, and monitoring.
