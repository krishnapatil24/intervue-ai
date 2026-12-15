
import { NextRequest } from "next/server";

import {
  successResponse,
  errorResponse,
} from "../../../../lib/api-response";

import { sessionSchema } from "../../../../features/interview/session.schema";

import type { SessionStatus } from "../../../../features/interview/session.types";

import {
  findSession,
  saveSession,
} from "../../../../features/interview/session.repository";

import { transitionSession } from "../../../../features/interview/session.utils";

// GET: Retrieve an interview session by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;

    const session = findSession(sessionId);

    if (!session) {
      return errorResponse("Session not found", 404);
    }

    return successResponse(
      session,
      "Session retrieved successfully"
    );
  } catch {
    return errorResponse(
      "Unable to retrieve session",
      500
    );
  }
}

// PATCH: Update interview session status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;
    const body = await request.json();

    const validation = sessionSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(
        "Invalid session request",
        400
      );
    }

    const { interviewId, action } = validation.data;

    const session = findSession(sessionId);

    if (!session) {
      return errorResponse("Session not found", 404);
    }

    if (session.interviewId !== interviewId) {
      return errorResponse(
        "Interview ID does not match",
        400
      );
    }

    const nextStatus: SessionStatus =
      action === "start"
        ? "in_progress"
        : action === "complete"
          ? "completed"
          : "cancelled";

    const updatedSession = transitionSession(
      session,
      nextStatus
    );

    saveSession(updatedSession);

    return successResponse(
      updatedSession,
      "Session updated successfully"
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error
        ? error.message
        : "Unable to update session",
      400
    );
  }
}
