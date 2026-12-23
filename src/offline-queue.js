const QUEUE_KEY = 'ticket-qr-worker.pending.v1';
const HISTORY_KEY = 'ticket-qr-worker.history.v1';

function read(key) { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } }
function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

export function queueTicket(value, idempotencyKey) {
  const queue = read(QUEUE_KEY).filter((item) => item.idempotencyKey !== idempotencyKey);
  queue.push({ value, idempotencyKey, queuedAt: new Date().toISOString() });
  write(QUEUE_KEY, queue);
}
export function pendingTickets() { return read(QUEUE_KEY); }
export function removeQueuedTicket(idempotencyKey) { write(QUEUE_KEY, read(QUEUE_KEY).filter((item) => item.idempotencyKey !== idempotencyKey)); }
export function saveTicket(ticket) { const history = [ticket, ...read(HISTORY_KEY).filter((item) => item.id !== ticket.id)].slice(0, 25); write(HISTORY_KEY, history); }
export function storedTickets() { return read(HISTORY_KEY); }
