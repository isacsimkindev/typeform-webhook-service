import {
  TypeformWebhookPayload,
  TypeformAnswer,
  NormalizedSubmission,
} from "../types/typeform";

/**
 * Extracts the human-readable value from a Typeform answer.
 * Each answer type stores its value in a different property.
 */
function extractAnswerValue(answer: TypeformAnswer): string {
  switch (answer.type) {
    case "text":
      return answer.text ?? "";
    case "email":
      return answer.email ?? "";
    case "number":
      return answer.number?.toString() ?? "";
    case "boolean":
      return answer.boolean ? "Yes" : "No";
    case "choice":
      return answer.choice?.label ?? "";
    case "date":
      return answer.date ?? "";
    case "phone_number":
      return answer.phone_number ?? "";
    default:
      return JSON.stringify(answer);
  }
}

/**
 * Validates that the incoming payload has the shape of a Typeform webhook.
 * Returns true if it looks like a valid form_response event.
 */
export function isValidTypeformPayload(
  body: unknown
): body is TypeformWebhookPayload {
  if (typeof body !== "object" || body === null) return false;

  const payload = body as Record<string, unknown>;

  return (
    payload.event_type === "form_response" &&
    typeof payload.form_response === "object" &&
    payload.form_response !== null
  );
}

/**
 * Parses a raw Typeform webhook payload into a NormalizedSubmission.
 * This is the single transformation point — Slack and Sheets services
 * consume NormalizedSubmission, never the raw payload.
 */
export function parseTypeformPayload(
  payload: TypeformWebhookPayload
): NormalizedSubmission {
  const { form_response } = payload;

  const fieldTitleMap = new Map<string, string>();
    for (const field of form_response.definition.fields) {
      fieldTitleMap.set(field.id, field.title);
    }

  return {
    formId: form_response.form_id,
    formTitle: form_response.definition.title,
    submissionId: form_response.token,
    submittedAt: form_response.submitted_at,
    answers: form_response.answers.map((answer) => ({
      fieldTitle: fieldTitleMap.get(answer.field.id) ?? answer.field.ref,
      value: extractAnswerValue(answer),
    })),
  };
}
