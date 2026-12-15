import { NextRequest } from "next/server";

import {
  successResponse,
  errorResponse,
} from "../../../lib/api-response";

import { sessionSchema } from "../../../features/interview/session.schema";
import { createInterviewSession } from "../../../features/interview/session.service";
import { saveSession } from "../../../features/interview/session.repository";
import { getCurrentUser } from "../../../features/auth/auth.service";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const body = await request.json();
    const validation = sessionSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse("Invalid session request", 400);
    }

    const { interviewId, action, configuration } = validation.data;

    if (action !== "start") {
      return errorResponse("Only session creation is supported", 400);
    }

    if (!configuration) {
      return errorResponse("Interview configuration is required", 400);
    }

    const session = createInterviewSession(
      interviewId,
      user._id,
      configuration
    );

    await saveSession(session);

    return successResponse(
      session,
      "Interview session created successfully",
      { status: 201 }
    );
  } catch (error) {
    console.error("[Create Session API]", error);
    return errorResponse("Unable to create interview session", 500);
  }
}