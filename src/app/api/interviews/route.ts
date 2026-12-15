import { NextRequest } from "next/server";

import {
  successResponse,
  errorResponse,
} from "../../../lib/api-response";

import { interviewSchema } from "../../../features/interview/interview.schema";
import { getCurrentUser } from "../../../features/auth/auth.service";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const body = await request.json();
    const validation = interviewSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(
        "Invalid interview configuration",
        400
      );
    }

    return successResponse(
      validation.data,
      "Interview configuration validated successfully",
      { status: 201 }
    );
  } catch (error) {
    console.error("[Interview API]", error);

    return errorResponse("Invalid request body", 400);
  }
}