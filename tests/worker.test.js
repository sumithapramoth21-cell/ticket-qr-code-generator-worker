import { describe, expect, it, vi } from 'vitest';
import { createTicket, createWithRetry } from '../src/api.js';
import { sanitizeText, validateTicket } from '../src/validation.js';

describe('ticket validation and sanitization', () => {
  it('removes markup before state-ready text is returned', () => {
    expect(sanitizeText('<script>alert(1)</script> Note')).toBe('scriptalert(1)/script Note');
  });

  it('rejects missing or malformed values', () => {
    const result = validateTicket({ ticketType: '', quantity: '0', notes: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toMatchObject({ ticketType: expect.any(String), quantity: expect.any(String) });
  });

  it('accepts a normalized valid ticket', () => {
    const result = validateTicket({ ticketType: 'standard', quantity: '2', notes: 'Front desk' });
    expect(result.valid).toBe(true);
    expect(result.value).toMatchObject({ ticketType: 'standard', quantity: 2, notes: 'Front desk' });
  });
});

describe('ticket API behavior', () => {
  it('sends an idempotency key and returns the server ticket', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { ticketNumber: 'TKT-1' } }) });
    const result = await createTicket({ quantity: 1 }, { fetchImpl, idempotencyKey: 'fixed-key' });
    expect(fetchImpl).toHaveBeenCalledWith('/api/v1/tickets', expect.objectContaining({ headers: expect.objectContaining({ 'Idempotency-Key': 'fixed-key' }) }));
    expect(result.ticketNumber).toBe('TKT-1');
  });

  it('reuses the same idempotency key on a retry', async () => {
    const fetchImpl = vi.fn()
      .mockRejectedValueOnce(new TypeError('network failed'))
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { ticketNumber: 'TKT-2' } }) });
    const result = await createWithRetry({ quantity: 1 }, { fetchImpl, retry: true, idempotencyKey: 'retry-key' });
    expect(result.ticketNumber).toBe('TKT-2');
    expect(fetchImpl.mock.calls[0][1].headers['Idempotency-Key']).toBe('retry-key');
    expect(fetchImpl.mock.calls[1][1].headers['Idempotency-Key']).toBe('retry-key');
  });

  it('returns structured server validation failures', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: { code: 'VALIDATION_ERROR', message: 'Invalid', fields: { quantity: 'Invalid quantity' } } }) });
    await expect(createTicket({}, { fetchImpl })).rejects.toMatchObject({ code: 'VALIDATION_ERROR', fields: { quantity: 'Invalid quantity' } });
  });
});
