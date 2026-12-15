import { z } from "zod";
import { randomUUID } from "node:crypto";

import {
  successResponse,
  errorResponse,
} from "../../../lib/api-response";

import { findSession } from "../../../features/interview/session.repository";

import {
  findEvaluationBySessionId,
  saveEvaluation,
} from "../../../features/evaluation/evaluation.repository";

import { evaluateInterviewTranscript } from "../../../features/evaluation/evaluation.service";
import { getCurrentUser } from "../../../features/auth/auth.service";

import type { InterviewEvaluation } from "../../../features/evaluation/evaluation.types";

const requestSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const body = await request.json();
    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse("Invalid session ID.", 400);
    }

    const { sessionId } = validation.data;

    const session = await findSession(sessionId);

    if (!session || session.userId !== user._id) {
      return errorResponse("Interview session not found.", 404);
    }

    if (session.status !== "completed") {
      return errorResponse(
        "Only completed interviews can be evaluated.",
        400
      );
    }

    const existingEvaluation =
      await findEvaluationBySessionId(sessionId);

    if (existingEvaluation) {
      return successResponse(
        existingEvaluation,
        "Evaluation already exists."
      );
    }

    const result = await evaluateInterviewTranscript(session.transcript);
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

    const savedEvaluation = await saveEvaluation(evaluationRecord);

    return successResponse(
      savedEvaluation,
      "Interview evaluated and saved successfully."
    );
  } catch (error) {
    console.error("[Evaluation API]", error);

    return errorResponse(
      error instanceof Error ? error.message : "Evaluation failed.",
      502
    );
  }
}