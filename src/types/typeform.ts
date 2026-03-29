// -------------------------------------------------------
// Typeform Webhook Payload Types
// -------------------------------------------------------
// Typeform sends a JSON payload when a form is submitted.
// These interfaces model the parts of that payload we care about.
// Full schema reference: https://www.typeform.com/developers/webhooks/example-payload/

export interface TypeformAnswer {
  field: {
    id: string;
    ref: string;
    type: string;
  };
  type: string;
  text?: string;       // short_text, long_text, etc.
  email?: string;      // email field type
  number?: number;     // number field type
  boolean?: boolean;   // yes_no field type
  choice?: {           // multiple_choice, dropdown
    label: string;
  };
  date?: string;       // date field type
  phone_number?: string;
}

export interface TypeformWebhookPayload {
  event_id: string;
  event_type: string; // "form_response"
  form_response: {
    form_id: string;
    token: string;     // unique submission ID
    landed_at: string; // ISO timestamp
    submitted_at: string;
    definition: {
      id: string;
      title: string;
      fields: Array<{
        id: string;
        ref: string;
        type: string;
        title: string;
      }>;
    };
    answers: TypeformAnswer[];
  };
}

// -------------------------------------------------------
// Normalized Submission — our internal clean format
// -------------------------------------------------------
// This is what our parser produces from the raw Typeform payload.
// Slack and Sheets services consume this, not the raw payload.

export interface NormalizedSubmission {
  formId: string;
  formTitle: string;
  submissionId: string;
  submittedAt: string;
  answers: Array<{
    fieldTitle: string;
    value: string;
  }>;
}
