import { createHash, randomUUID } from 'node:crypto';

const tickets = globalThis.__tickets ?? new Map();
const idempotency = globalThis.__ticketIdempotency ?? new Map();
let sequence = globalThis.__ticketSequence ?? 1;
globalThis.__tickets = tickets;
globalThis.__ticketIdempotency = idempotency;
globalThis.__ticketSequence = sequence;

function send(res, status, body) { res.status(status).json(body); }

function validate(input) {
  const errors = {};
  if (!['standard', 'priority', 'vip'].includes(input.ticketType)) errors.ticketType = 'Choose a valid ticket type.';
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 100) errors.quantity = 'Quantity must be a whole number from 1 to 100.';
  if (typeof input.notes !== 'string' || input.notes.length > 500) errors.notes = 'Notes must be 500 characters or fewer.';
  return errors;
}

export default function handler(req, res) {
  if (req.method === 'GET') return send(res, 200, { data: [...tickets.values()], pagination: { page: 1, pageSize: 100, total: tickets.size } });
  if (req.method !== 'POST') return send(res, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET or POST.' } });
  const key = req.headers['idempotency-key'];
  if (!key || typeof key !== 'string') return send(res, 400, { error: { code: 'MISSING_IDEMPOTENCY_KEY', message: 'Idempotency-Key is required.' } });
  const body = req.body || {};
  const errors = validate(body);
  if (Object.keys(errors).length > 0) return send(res, 422, { error: { code: 'VALIDATION_ERROR', message: 'One or more fields are invalid.', fields: errors } });
  const requestHash = createHash('sha256').update(JSON.stringify(body)).digest('hex');
  const previous = idempotency.get(key);
  if (previous && previous.requestHash !== requestHash) return send(res, 409, { error: { code: 'IDEMPOTENCY_CONFLICT', message: 'The idempotency key was reused with different data.' } });
  if (previous) return send(res, 201, { data: previous.ticket });
  const ticket = { id: randomUUID(), ticketNumber: `TKT-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${String(sequence++).padStart(6, '0')}`, ticketType: body.ticketType, quantity: body.quantity, notes: body.notes, status: 'active', issuedAt: body.issuedAt, qr: { version: 1, payload: `ticket:${randomUUID()}` } };
  tickets.set(ticket.id, ticket);
  idempotency.set(key, { requestHash, ticket });
  return send(res, 201, { data: ticket });
}
