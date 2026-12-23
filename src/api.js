export function makeIdempotencyKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `ticket-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function createTicket(value, { fetchImpl = fetch, signal, idempotencyKey = makeIdempotencyKey() } = {}) {
  const response = await fetchImpl('/api/v1/tickets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(value),
    signal
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'The ticket could not be created.');
    error.code = body?.error?.code || 'REQUEST_FAILED';
    error.fields = body?.error?.fields || {};
    throw error;
  }
  return { ...body.data, idempotencyKey };
}

export async function createWithRetry(value, options = {}) {
  const key = options.idempotencyKey || makeIdempotencyKey();
  try {
    return await createTicket(value, { ...options, idempotencyKey: key });
  } catch (error) {
    if (!options.retry || !['TypeError', 'AbortError'].includes(error.name)) throw error;
    return createTicket(value, { ...options, idempotencyKey: key });
  }
}
