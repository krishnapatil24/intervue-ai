import { NextRequest } from "next/server";

import {
  successResponse,
  errorResponse,
} from "../../../../../lib/api-response";

import { transcriptSchema } from "../../../../../features/interview/transcript.schema";

import {
  findSession,
  replaceTranscript,
} from "../../../../../features/interview/session.repository";

import { getCurrentUser } from "../../../../../features/auth/auth.service";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const { sessionId } = await params;
    const body = await request.json();

    const validation = transcriptSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse("Invalid transcript data", 400);
    }

    const { interviewId, transcript } = validation.data;
    const session = await findSession(sessionId);

    if (!session || session.userId !== user._id) {
      return errorResponse("Session not found", 404);
    }

    if (session.interviewId !== interviewId) {
      return errorResponse("Interview ID does not match", 400);
    }

    if (session.status !== "in_progress") {
      return errorResponse(
        "Transcript can only be saved for an active session",
        409
      );
    }

    const updatedSession = await replaceTranscript(sessionId, transcript);

    if (!updatedSession) {
      return errorResponse("Unable to save transcript", 500);
    }

    return successResponse(
      updatedSession,
      "Transcript saved successfully"
    );
  } catch (error) {
    console.error("[Transcript API]", error);

    return errorResponse(
      error instanceof Error ? error.message : "Unable to save transcript",
      500
    );
  }
}