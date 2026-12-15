import { findEvaluationBySessionId } from "../../../../features/evaluation/evaluation.repository";
import { findSession } from "../../../../features/interview/session.repository";

import { getCurrentUser } from "../../../../features/auth/auth.service";

import {
  successResponse,
  errorResponse,
} from "../../../../lib/api-response";

type RouteContext = {
  params: Promise<{
    sessionId: string;
  }>;
};

export async function GET(
  request: Request,
  context: RouteContext
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const { sessionId } = await context.params;

    if (!sessionId) {
      return errorResponse("Session ID is required.", 400);
    }

    const session = await findSession(sessionId);

    if (!session || session.userId !== user._id) {
      return errorResponse("Evaluation not found.", 404);
    }

    const evaluation = await findEvaluationBySessionId(sessionId);

    if (!evaluation) {
      return errorResponse("Evaluation not found.", 404);
    }

    return successResponse(
      evaluation,
      "Evaluation retrieved successfully."
    );
  } catch (error) {
    console.error("Get evaluation API error:", error);

    return errorResponse(
      "Failed to retrieve evaluation.",
      500
    );
  }
}