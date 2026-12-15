
import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "../../../lib/api-response";
import { interviewSchema } from "../../../features/interview/interview.schema";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = interviewSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(
        "Invalid interview configuration",
        400
      );
    }

    const interviewData = validation.data;

    return successResponse(
      interviewData,
      "Interview configuration validated successfully",
      { status: 201 }
    );
  } catch {
    return errorResponse("Invalid request body", 400);
  }
}
