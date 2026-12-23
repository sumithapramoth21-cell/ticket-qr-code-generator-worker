import { createWithRetry } from './api.js';
import { sanitizeText, validateTicket } from './validation.js';
import './styles.css';

const form = document.querySelector('#ticket-form');
const submitButton = document.querySelector('#submit-button');
const message = document.querySelector('#message');
const status = document.querySelector('#connection-status');
const ticketList = document.querySelector('#ticket-list');
const refreshButton = document.querySelector('#refresh-button');

function setMessage(text, kind = 'info') {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = !text;
}

function setBusy(busy) {
  submitButton.disabled = busy;
  submitButton.setAttribute('aria-busy', String(busy));
  submitButton.textContent = busy ? 'Generating…' : 'Generate QR ticket';
}

function showErrors(errors) {
  document.querySelectorAll('[data-error-for]').forEach((node) => {
    const field = node.dataset.errorFor;
    const input = document.querySelector(`#${field}`);
    const text = errors[field] || '';
    node.textContent = text;
    input?.classList.toggle('invalid', Boolean(text));
    input?.setAttribute('aria-invalid', String(Boolean(text)));
  });
}

function renderTicket(ticket) {
  ticketList.replaceChildren();
  const article = document.createElement('article');
  article.className = 'ticket-result';
  const title = document.createElement('h3');
  title.textContent = ticket.ticketNumber || 'Ticket created';
  const details = document.createElement('p');
  details.textContent = `${ticket.ticketType} · quantity ${ticket.quantity} · ${ticket.status || 'active'}`;
  const qr = document.createElement('code');
  qr.className = 'qr-payload';
  qr.textContent = ticket.qr?.payload || 'QR payload pending';
  article.append(title, details, qr);
  ticketList.append(article);
}

function updateConnection() {
  const offline = !navigator.onLine;
  status.hidden = !offline;
  status.textContent = offline ? 'You are offline. Your entries stay on this screen until you reconnect.' : '';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage('');
  const formData = new FormData(form);
  const result = validateTicket({
    ticketType: formData.get('ticketType'),
    quantity: formData.get('quantity'),
    notes: formData.get('notes')
  });
  showErrors(result.errors);
  if (!result.valid) {
    setMessage('Please correct the highlighted fields.', 'error');
    form.querySelector('.invalid')?.focus();
    return;
  }

  setBusy(true);
  try {
    const ticket = await createWithRetry(result.value, { retry: navigator.onLine });
    renderTicket(ticket);
    form.reset();
    showErrors({});
    console.log('[Analytics] User interacted with Ticket QR Code Generator Worker');
    setMessage('Ticket created successfully.', 'success');
  } catch (error) {
    setMessage(navigator.onLine ? error.message : 'The ticket is not confirmed yet. Reconnect and retry.', 'error');
  } finally {
    setBusy(false);
  }
});

refreshButton.addEventListener('click', () => {
  setMessage('No data found. Create a ticket to see it here.');
});

window.addEventListener('online', updateConnection);
window.addEventListener('offline', updateConnection);
updateConnection();
