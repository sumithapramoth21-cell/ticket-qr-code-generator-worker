import { createServer } from 'node:http';
import { randomUUID, createHash } from 'node:crypto';

const tickets = new Map();
const idempotency = new Map();
let sequence = 1;

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let raw = '';
    request.on('data', (chunk) => { raw += chunk; if (raw.length > 100_000) reject(new Error('payload too large')); });
    request.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('invalid json')); } });
    request.on('error', reject);
  });
}

function validate(input) {
  const errors = {};
  if (!['standard', 'priority', 'vip'].includes(input.ticketType)) errors.ticketType = 'Choose a valid ticket type.';
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 100) errors.quantity = 'Quantity must be a whole number from 1 to 100.';
  if (typeof input.notes !== 'string' || input.notes.length > 500) errors.notes = 'Notes must be 500 characters or fewer.';
  return errors;
}

const server = createServer(async (request, response) => {
  try {
    if (request.method === 'GET' && request.url === '/healthz') return json(response, 200, { status: 'ok' });
    if (request.method === 'GET' && request.url === '/api/v1/tickets') return json(response, 200, { data: [...tickets.values()], pagination: { page: 1, pageSize: 100, total: tickets.size } });
    if (request.method !== 'POST' || request.url !== '/api/v1/tickets') return json(response, 404, { error: { code: 'NOT_FOUND', message: 'Route not found.' } });

    const key = request.headers['idempotency-key'];
    if (!key || typeof key !== 'string') return json(response, 400, { error: { code: 'MISSING_IDEMPOTENCY_KEY', message: 'Idempotency-Key is required.' } });
    const body = await readBody(request);
    const errors = validate(body);
    if (Object.keys(errors).length) return json(response, 422, { error: { code: 'VALIDATION_ERROR', message: 'One or more fields are invalid.', fields: errors } });

    const requestHash = createHash('sha256').update(JSON.stringify(body)).digest('hex');
    const previous = idempotency.get(key);
    if (previous && previous.requestHash !== requestHash) return json(response, 409, { error: { code: 'IDEMPOTENCY_CONFLICT', message: 'The idempotency key was reused with different data.' } });
    if (previous) return json(response, 201, { data: previous.ticket });

    const ticket = {
      id: randomUUID(),
      ticketNumber: `TKT-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${String(sequence++).padStart(6, '0')}`,
      ticketType: body.ticketType,
      quantity: body.quantity,
      notes: body.notes,
      status: 'active',
      issuedAt: body.issuedAt,
      qr: { version: 1, payload: `ticket:${randomUUID()}` }
    };
    tickets.set(ticket.id, ticket);
    idempotency.set(key, { requestHash, ticket });
    return json(response, 201, { data: ticket });
  } catch {
    return json(response, 400, { error: { code: 'BAD_REQUEST', message: 'The request could not be processed safely.' } });
  }
});

server.listen(3000, () => console.log('Ticket API listening on port 3000'));
