import dotenv from "dotenv";
dotenv.config(); // Load .env before anything else reads process.env

import express from "express";
import webhookRouter from "./routes/webhook";

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON bodies (Typeform sends application/json)
app.use(express.json());

// Health check — useful for Railway to confirm the service is up
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// Mount webhook routes under /webhooks
app.use("/webhooks", webhookRouter);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Webhook service running on port ${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health`);
  console.log(`   Webhook endpoint: http://localhost:${PORT}/webhooks/typeform`);
});
