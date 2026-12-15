
import { NextResponse } from "next/server";

type ApiResponseOptions = {
  status?: number;
};

export function successResponse<T>(
  data: T,
  message = "Request successful",
  options: ApiResponseOptions = {}
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status: options.status ?? 200 }
  );
}

export function errorResponse(
  message: string,
  status = 500
) {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
    },
    { status }
  );
}
