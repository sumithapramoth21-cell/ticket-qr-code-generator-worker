import QRCode from 'qrcode';
import { createWithRetry, makeIdempotencyKey } from './api.js';
import { pendingTickets, queueTicket, removeQueuedTicket, saveTicket, storedTickets } from './offline-queue.js';
import { validateTicket } from './validation.js';
import './styles.css';

const form = document.querySelector('#ticket-form');
const submitButton = document.querySelector('#submit-button');
const message = document.querySelector('#message');
const status = document.querySelector('#connection-status');
const ticketList = document.querySelector('#ticket-list');
const refreshButton = document.querySelector('#refresh-button');

function setMessage(text, kind = 'info') { message.textContent = text; message.dataset.kind = kind; message.hidden = !text; }
function setBusy(busy) { submitButton.disabled = busy; submitButton.setAttribute('aria-busy', String(busy)); submitButton.textContent = busy ? 'Generating…' : 'Generate QR ticket'; }
function showErrors(errors) { document.querySelectorAll('[data-error-for]').forEach((node) => { const field = node.dataset.errorFor; const input = document.querySelector(`#${field}`); const text = errors[field] || ''; node.textContent = text; input?.classList.toggle('invalid', Boolean(text)); input?.setAttribute('aria-invalid', String(Boolean(text))); }); }
async function renderTicket(ticket) { ticketList.replaceChildren(); const article = document.createElement('article'); article.className = 'ticket-result'; const title = document.createElement('h3'); title.textContent = ticket.ticketNumber || 'Ticket created'; const details = document.createElement('p'); details.textContent = `${ticket.ticketType} · quantity ${ticket.quantity} · ${ticket.status || 'active'}`; const canvas = document.createElement('canvas'); canvas.className = 'qr-code'; canvas.width = 220; canvas.height = 220; canvas.setAttribute('aria-label', `QR code for ${ticket.ticketNumber || 'ticket'}`); await QRCode.toCanvas(canvas, ticket.qr?.payload || ticket.id, { errorCorrectionLevel: 'M', margin: 2, width: 220 }); const caption = document.createElement('p'); caption.className = 'qr-caption'; caption.textContent = 'Scan this code to validate the ticket.'; article.append(title, details, canvas, caption); ticketList.append(article); }
function updateConnection() { const offline = !navigator.onLine; status.hidden = !offline && pendingTickets().length === 0; status.textContent = offline ? 'You are offline. New tickets will be queued on this device.' : pendingTickets().length ? 'Pending tickets are ready to retry.' : ''; }
async function flushQueue() { if (!navigator.onLine) return; for (const item of pendingTickets()) { try { const ticket = await createWithRetry(item.value, { idempotencyKey: item.idempotencyKey }); removeQueuedTicket(item.idempotencyKey); saveTicket(ticket); await renderTicket(ticket); } catch { break; } } updateConnection(); }

form.addEventListener('submit', async (event) => { event.preventDefault(); setMessage(''); const formData = new FormData(form); const result = validateTicket({ ticketType: formData.get('ticketType'), quantity: formData.get('quantity'), notes: formData.get('notes') }); showErrors(result.errors); if (!result.valid) { setMessage('Please correct the highlighted fields.', 'error'); form.querySelector('.invalid')?.focus(); return; }
const idempotencyKey = makeIdempotencyKey(); setBusy(true); try { if (!navigator.onLine) { queueTicket(result.value, idempotencyKey); setMessage('You are offline. The ticket is saved here and will retry when connection returns.', 'info'); return; } const ticket = await createWithRetry(result.value, { retry: true, idempotencyKey }); saveTicket(ticket); await renderTicket(ticket); form.reset(); showErrors({}); console.log('[Analytics] User interacted with Ticket QR Code Generator Worker'); setMessage('Ticket created successfully.', 'success'); } catch (error) { if (!navigator.onLine || error.name === 'TypeError') { queueTicket(result.value, idempotencyKey); setMessage('Connection lost. The ticket is saved here for retry.', 'error'); } else setMessage(error.message, 'error'); } finally { setBusy(false); updateConnection(); } });
refreshButton.addEventListener('click', async () => { const tickets = storedTickets(); if (!tickets.length) { setMessage('No data found. Create a ticket to see it here.'); return; } await renderTicket(tickets[0]); setMessage('Showing the latest saved ticket.'); });
window.addEventListener('online', flushQueue); window.addEventListener('online', updateConnection); window.addEventListener('offline', updateConnection); updateConnection();
