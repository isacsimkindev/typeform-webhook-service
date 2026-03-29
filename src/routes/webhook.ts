import { Router, Request, Response } from "express";
import { isValidTypeformPayload, parseTypeformPayload } from "../utils/parser";
import { notifySlack } from "../services/slack";
import { logToSheets } from "../services/sheets";

const router = Router();

/**
 * POST /webhooks/typeform
 *
 * This is the endpoint Typeform hits when a form is submitted.
 * Flow:
 *   1. Validate the payload shape
 *   2. Parse into our normalized format
 *   3. Fan out to Slack and Sheets in parallel
 *   4. Return 200 (Typeform retries on non-2xx, so we always return 200
 *      even if one downstream service fails — we just log the error)
 */
router.post("/typeform", async (req: Request, res: Response): Promise<void> => {
  console.log("[Webhook] Received POST /webhooks/typeform");

  // Step 1: Validate
  if (!isValidTypeformPayload(req.body)) {
    console.warn("[Webhook] Invalid payload received — not a Typeform form_response");
    res.status(400).json({ error: "Invalid Typeform payload" });
    return;
  }

  // Step 2: Parse
  const submission = parseTypeformPayload(req.body);
  console.log(`[Webhook] Parsed submission ${submission.submissionId} from "${submission.formTitle}"`);

  // Step 3: Fan out to services (parallel, independent failures)
  const results = await Promise.allSettled([
    notifySlack(submission),
    logToSheets(submission),
  ]);

  // Log any failures but don't let them affect the 200 response
  results.forEach((result, index) => {
    const serviceName = index === 0 ? "Slack" : "Sheets";
    if (result.status === "rejected") {
      console.error(`[Webhook] ${serviceName} failed:`, result.reason);
    }
  });

  // Step 4: Always return 200 so Typeform doesn't retry
  res.status(200).json({
    received: true,
    submissionId: submission.submissionId,
  });
});

export default router;
