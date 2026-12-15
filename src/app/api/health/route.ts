
import { successResponse } from "../../../lib/api-response";

export async function GET() {
  return successResponse(
    {
      status: "healthy",
      timestamp: new Date().toISOString(),
    },
    "Intervue AI API is running"
  );
}
