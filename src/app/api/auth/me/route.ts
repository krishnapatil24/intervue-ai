import { NextResponse } from "next/server";

import { getCurrentUser } from "../../../../features/auth/auth.service";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("[Current User API]", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve user." },
      { status: 500 }
    );
  }
}