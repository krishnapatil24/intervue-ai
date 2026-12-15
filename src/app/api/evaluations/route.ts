
import { z } from "zod";
import { randomUUID } from "node:crypto";

import {
  successResponse,
  errorResponse,
} from "../../../lib/api-response";

import { findSession } from "../../../features/interview/session.repository";

import { evaluateInterviewTranscript } from "../../../features/evaluation/evaluation.service";

import { saveEvaluation } from "../../../features/evaluation/evaluation.repository";

import type { InterviewEvaluation } from "../../../features/evaluation/evaluation.types";

const requestSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
});

export async function POST(request: Request) {
  try {
    // 1. Validate request
    const body = await request.json();
    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse("Invalid session ID.", 400);
    }

    const { sessionId } = validation.data;

    // 2. Find completed interview session
    const session = findSession(sessionId);

    if (!session) {
      return errorResponse("Interview session not found.", 404);
    }

    if (session.status !== "completed") {
      return errorResponse(
        "Only completed interviews can be evaluated.",
        400
      );
    }

    // 3. Generate evaluation
    const result = await evaluateInterviewTranscript(
      session.transcript
    );

    // 4. Create evaluation record
    const now = new Date();

    const evaluationRecord: InterviewEvaluation = {
      _id: randomUUID(),
      sessionId: session._id,
      interviewId: session.interviewId,
      overallScore: result.overallScore,
      evaluation: result.evaluation,
      status: "completed",
      createdAt: now,
      updatedAt: now,
    };

    // 5. Save evaluation to JSON file
    saveEvaluation(evaluationRecord);

    // 6. Return saved evaluation
    return successResponse(
      evaluationRecord,
      "Interview evaluated and saved successfully."
    );
  } catch (error) {
    console.error("Evaluation API error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Unknown evaluation error";

    return errorResponse(message, 502);
  }
}
