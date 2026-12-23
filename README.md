# Ticket QR Code Generator Worker

## Run locally

```bash
npm install
npm run server
npm run dev
```

Run checks with:

```bash
npm test
npm run build
npm run lint
```

## Vercel deployment

Import the repository into Vercel. The Vite frontend builds to `dist`, and the serverless API is `api/v1/tickets.js`. The browser calls `/api/v1/tickets`, so no API URL change is needed.

The demo API uses in-memory storage and browser local storage for offline recovery. Use a managed database before production deployment because serverless memory is not durable.

## Required behavior

The implementation includes accessible form controls, field validation, safe text handling, loading and empty states, offline queueing, idempotent API requests, real QR rendering, and the simulated analytics message required by the brief.
