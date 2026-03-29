/**
 * test-webhook.ts
 *
 * Run with: npm run test:webhook
 *
 * Sends a mock Typeform webhook payload to your local server.
 * Make sure the server is running first (npm run dev).
 *
 * This lets you test the full flow (parse → Slack → Sheets)
 * without needing ngrok or a real Typeform submission.
 */

import axios from "axios";

const WEBHOOK_URL = "http://localhost:3000/webhooks/typeform";

// This mimics the actual payload structure Typeform sends.
// Adjust the fields/answers to match whatever test form you create.
const mockPayload = {
  event_id: "test-event-001",
  event_type: "form_response",
  form_response: {
    form_id: "abc123",
    token: "submission-token-test-001",
    landed_at: "2026-03-27T10:00:00Z",
    submitted_at: "2026-03-27T10:01:30Z",
    definition: {
      id: "abc123",
      title: "Contact Request",
      fields: [
        { id: "field-1", ref: "name-ref", type: "short_text", title: "Name" },
        { id: "field-2", ref: "email-ref", type: "email", title: "Email" },
        { id: "field-3", ref: "message-ref", type: "long_text", title: "Message" },
      ],
    },
    answers: [
      {
        field: { id: "field-1", ref: "name-ref", type: "short_text" },
        type: "text",
        text: "Jane Doe",
      },
      {
        field: { id: "field-2", ref: "email-ref", type: "email" },
        type: "email",
        email: "jane@example.com",
      },
      {
        field: { id: "field-3", ref: "message-ref", type: "long_text" },
        type: "text",
        text: "I'm interested in learning more about your integration services.",
      },
    ],
  },
};

async function sendTestWebhook() {
  console.log("Sending mock Typeform webhook to", WEBHOOK_URL);
  console.log("---");

  try {
    const response = await axios.post(WEBHOOK_URL, mockPayload, {
      headers: { "Content-Type": "application/json" },
    });

    console.log("✅ Response status:", response.status);
    console.log("✅ Response body:", JSON.stringify(response.data, null, 2));
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error("❌ Request failed:", error.response?.status, error.response?.data);
    } else {
      console.error("❌ Request failed:", error);
    }
  }
}

sendTestWebhook();
