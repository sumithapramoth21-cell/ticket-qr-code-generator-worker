import { beforeEach, describe, expect, it } from 'vitest';
import { pendingTickets, queueTicket, removeQueuedTicket } from '../src/offline-queue.js';

beforeEach(() => localStorage.clear());

describe('offline ticket queue', () => {
  it('stores an unsent ticket and removes it after successful retry', () => {
    queueTicket({ ticketType: 'standard', quantity: 1 }, 'key-1');
    expect(pendingTickets()).toHaveLength(1);
    removeQueuedTicket('key-1');
    expect(pendingTickets()).toHaveLength(0);
  });
});
