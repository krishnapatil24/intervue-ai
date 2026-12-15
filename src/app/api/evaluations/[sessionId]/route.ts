
import { findEvaluationBySessionId } from "../../../../features/evaluation/evaluation.repository";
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
    const { sessionId } = await context.params;

    if (!sessionId) {
      return errorResponse("Session ID is required.", 400);
    }

    const evaluation =
      findEvaluationBySessionId(sessionId);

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
