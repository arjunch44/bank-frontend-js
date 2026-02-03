# Bank Frontend (React + Vite) — MVP

This is a **security-first (PCI-friendly) frontend MVP** for the `bank-backend-py` FastAPI service.

## Backend endpoints this UI expects

From the backend README:

- `POST /auth/register`
- `POST /auth/login`
- `POST /accounts`
- `GET /accounts`
- `GET /accounts/{account_id}`
- `PATCH /accounts/{account_id}`
- `POST /transactions`
- `GET /transactions/{transaction_id}`
- `GET /transactions/account/{account_id}`
- `GET /health`

## Setup

1. Install **Node.js LTS** (which includes `npm`).
2. In this folder:

```bash
cp .env.example .env
npm install
npm run dev
```

Then open the dev server URL (usually `http://localhost:5173`).

## PCI-oriented guardrails in this MVP

- **No cardholder data collection**: no PAN/CVV/PIN fields; nothing stored client-side.
- **Token handling**: access token stored in-memory by default; optional session storage toggle included but discouraged for production.
- **Safe logging**: API errors are normalized and redacted; do not log request bodies or auth headers.
- **Secure defaults**: `referrer` is disabled via `<meta name="referrer" content="no-referrer" />`; forms avoid `autocomplete` for sensitive inputs.

## Notes for production hardening

- Serve behind HTTPS, set HSTS at the reverse proxy.
- Set a strict Content Security Policy at the server / CDN.
- Use same-site, httpOnly cookies for auth if possible (preferred over localStorage).
- Add WAF/rate limiting and bot protection.

