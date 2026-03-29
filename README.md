# Typeform Webhook Service

A lightweight webhook integration service that receives Typeform form submissions and fans out to:

- **Slack** — Sends a formatted notification via Incoming Webhook
- **Google Sheets** — Appends a new row with submission data

Built with Node.js, TypeScript, and Express. Designed for deployment on Railway.

## Project Structure

```
src/
├── index.ts              # Express server entry point
├── routes/
│   └── webhook.ts        # POST /webhooks/typeform handler
├── services/
│   ├── slack.ts          # Slack notification via Incoming Webhook
│   └── sheets.ts         # Google Sheets row append via service account
├── types/
│   └── typeform.ts       # TypeScript interfaces for payloads
└── utils/
    ├── parser.ts         # Validates & normalizes Typeform payloads
    └── test-webhook.ts   # Local testing script with mock payload
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in your `.env` with:

- `SLACK_WEBHOOK_URL` — From your Slack app's Incoming Webhooks page
- `GOOGLE_SHEET_ID` — The ID from your spreadsheet URL
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` — Your service account's email
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` — The `private_key` field from your service account JSON key file

### 3. Run locally

```bash
npm run dev
```

### 4. Test locally

In a separate terminal (while the server is running):

```bash
npm run test:webhook
```

This sends a mock Typeform payload to `localhost:3000/webhooks/typeform`.

## Deployment (Railway)

1. Push to a GitHub repo
2. Connect the repo in Railway
3. Set all environment variables in Railway's dashboard
4. Railway auto-detects the `npm run build` + `npm start` scripts
5. Point your Typeform webhook URL to `https://your-app.up.railway.app/webhooks/typeform`

## Endpoints

| Method | Path                  | Description                    |
| ------ | --------------------- | ------------------------------ |
| GET    | `/health`             | Health check (returns 200)     |
| POST   | `/webhooks/typeform`  | Receives Typeform submissions  |
