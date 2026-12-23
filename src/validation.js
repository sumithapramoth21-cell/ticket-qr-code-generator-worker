const TICKET_TYPES = new Set(['standard', 'priority', 'vip']);

export function sanitizeText(value, maxLength = 500) {
  return String(value ?? '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function validateTicket(input) {
  const errors = {};
  const ticketType = sanitizeText(input.ticketType, 30);
  const notes = sanitizeText(input.notes, 500);
  const quantity = Number(input.quantity);

  if (!TICKET_TYPES.has(ticketType)) errors.ticketType = 'Choose a valid ticket type.';
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    errors.quantity = 'Quantity must be a whole number from 1 to 100.';
  }
  if (notes.length > 500) errors.notes = 'Notes must be 500 characters or fewer.';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { ticketType, quantity, notes, issuedAt: new Date().toISOString() }
  };
}
