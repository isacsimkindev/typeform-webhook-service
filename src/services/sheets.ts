import { google } from "googleapis";
import { NormalizedSubmission } from "../types/typeform";

const SHEET_ID = process.env.GOOGLE_SHEET_ID;
const SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const PRIVATE_KEY = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(
  /\\n/g,
  "\n"
);

/**
 * Creates an authenticated Google Sheets client using service account credentials.
 * The private key needs the \\n → real newline replacement because
 * environment variables store it as a literal string.
 */
function getAuthenticatedClient() {
  if (!SERVICE_ACCOUNT_EMAIL || !PRIVATE_KEY) {
    throw new Error(
      "Google service account credentials are not configured in environment"
    );
  }

  const auth = new google.auth.JWT({
    email: SERVICE_ACCOUNT_EMAIL,
    key: PRIVATE_KEY,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

/**
 * Appends a submission as a new row in the target Google Sheet.
 *
 * Expected sheet columns (Row 1 headers):
 *   Timestamp | Submission ID | Form Title | Field 1 | Field 2 | ...
 *
 * Each answer becomes its own column. If new fields appear that don't
 * have headers yet, Sheets will just extend the row — no crash.
 */
export async function logToSheets(
  submission: NormalizedSubmission
): Promise<void> {
  if (!SHEET_ID) {
    throw new Error("GOOGLE_SHEET_ID is not configured in environment");
  }

  const sheets = getAuthenticatedClient();

  // Build the row: fixed columns first, then one column per answer
  const row: string[] = [
    new Date(submission.submittedAt).toLocaleString(),
    submission.submissionId,
    submission.formTitle,
    ...submission.answers.map((a) => a.value),
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: "Sheet1!A:A", // Sheets auto-detects the next empty row
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [row],
    },
  });

  console.log(
    `[Sheets] Row appended for submission ${submission.submissionId}`
  );
}
