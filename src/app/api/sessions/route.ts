
import { NextRequest } from "next/server";
import {
  successResponse,
  errorResponse,
} from "../../../lib/api-response";

import { sessionSchema } from "../../../features/interview/session.schema";
import { createInterviewSession } from "../../../features/interview/session.service";
import { saveSession } from "../../../features/interview/session.repository";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = sessionSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse("Invalid session request", 400);
    }

    const { interviewId, action, configuration } = validation.data;

    if (action !== "start") {
      return errorResponse(
        "Only session creation is supported",
        400
      );
    }

    if (!configuration) {
      return errorResponse(
        "Interview configuration is required",
        400
      );
    }

    // Temporary user ID until authentication is implemented.
    const userId = "development-user";

    const session = createInterviewSession(
      interviewId,
      userId,
      configuration
    );

    saveSession(session);

    return successResponse(
      session,
      "Interview session created successfully",
      { status: 201 }
    );
  } catch {
    return errorResponse("Invalid request body", 400);
  }
}
