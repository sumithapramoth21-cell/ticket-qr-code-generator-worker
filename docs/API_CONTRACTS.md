# API Contracts

Base path: `/api/v1`

All timestamps are ISO-8601 UTC strings. All responses are JSON. Authentication is required for every endpoint in the implementation phase.

## Common error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "requestId": "opaque-request-id",
    "fields": {
      "quantity": "Quantity must be an integer between 1 and 100."
    }
  }
}
```

The API must never return stack traces, secrets, database credentials, or raw unsanitized input in an error response.

## GET `/api/v1/tickets`

Returns a paginated ticket list.

Query parameters:

- `status`: optional `active`, `expired`, or `revoked`.
- `page`: optional positive integer, default 1.
- `pageSize`: optional integer from 1 to 100, default 25.
- `search`: optional ticket number prefix, sanitized and length-limited.

Success `200`:

```json
{
  "data": [],
  "pagination": { "page": 1, "pageSize": 25, "total": 0 }
}
```

An empty result is still a successful response. The client must render `No data found`, not a blank screen.

## POST `/api/v1/tickets`

Creates one ticket. The client must send a unique `Idempotency-Key` header.

Request:

```json
{
  "ticketType": "standard",
  "quantity": 1,
  "issuedAt": "2026-12-23T05:10:00Z",
  "notes": "Optional sanitized note"
}
```

Success `201`:

```json
{
  "data": {
    "id": "uuid",
    "ticketNumber": "TKT-20261223-000001",
    "ticketType": "standard",
    "quantity": 1,
    "status": "active",
    "issuedAt": "2026-12-23T05:10:00Z",
    "qr": {
      "version": 1,
      "payload": "opaque-signed-payload"
    }
  }
}
```

Repeated requests with the same idempotency key and equivalent body return the original successful result. Reuse with a different body returns `409 IDEMPOTENCY_CONFLICT`.

Validation failure `422` uses the common error response with field-level errors. Connectivity failures are client-side states and do not change the API contract.

## GET `/api/v1/tickets/{ticketId}`

Returns one ticket and its current state. Unknown IDs return `404 NOT_FOUND` without revealing whether other records exist.

## POST `/api/v1/tickets/{ticketId}/validate`

Validates a scanned QR payload.

Request:

```json
{ "payload": "opaque-signed-payload" }
```

Success `200`:

```json
{
  "data": {
    "valid": true,
    "ticketId": "uuid",
    "status": "active",
    "reason": null
  }
}
```

A known but unusable ticket returns `200` with `valid: false` and a safe reason such as `expired` or `revoked`. A malformed payload returns `422`.

## POST `/api/v1/tickets/{ticketId}/revoke`

Manager-authorized operation to revoke a ticket.

Request:

```json
{ "reason": "Duplicate issue" }
```

Success `200` returns the updated ticket. The action creates a `TICKET_EVENT` record.

## Health and readiness

- `GET /healthz`: process health only.
- `GET /readyz`: database and required dependency readiness.

These endpoints must not expose environment variables or credentials.

## Client contract requirements

- Every asynchronous call exposes loading state.
- Abort or ignore stale responses when the user changes context.
- Preserve form input through retry.
- Map `422` field errors to inputs.
- Log the exact simulated analytics message only after a confirmed primary action.
