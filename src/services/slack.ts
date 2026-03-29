import axios from "axios";
import { NormalizedSubmission } from "../types/typeform";

const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;

/**
 * Builds a Slack Block Kit message from a normalized submission.
 * Block Kit gives us rich formatting without much complexity.
 * Reference: https://api.slack.com/block-kit
 */
function buildSlackMessage(submission: NormalizedSubmission) {
  const answerLines = submission.answers
    .map((a) => `*${a.fieldTitle}:* ${a.value}`)
    .join("\n");

  return {
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `📋 New Submission: ${submission.formTitle}`,
          emoji: true,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: answerLines,
        },
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Submission ID: \`${submission.submissionId}\` | ${new Date(submission.submittedAt).toLocaleString()}`,
          },
        ],
      },
    ],
  };
}

/**
 * Sends a formatted notification to Slack via Incoming Webhook.
 * Throws on failure so the caller can handle it.
 */
export async function notifySlack(
  submission: NormalizedSubmission
): Promise<void> {
  if (!SLACK_WEBHOOK_URL) {
    throw new Error("SLACK_WEBHOOK_URL is not configured in environment");
  }

  const message = buildSlackMessage(submission);

  const response = await axios.post(SLACK_WEBHOOK_URL, message, {
    headers: { "Content-Type": "application/json" },
  });

  if (response.status !== 200) {
    throw new Error(`Slack responded with status ${response.status}`);
  }

  console.log(`[Slack] Notification sent for submission ${submission.submissionId}`);
}
