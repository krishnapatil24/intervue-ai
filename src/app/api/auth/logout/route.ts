import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  AUTH_COOKIE_NAME,
  revokeUserSession,
} from "../../../../features/auth/auth.service";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    if (token) {
      await revokeUserSession(token);
    }

    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully.",
    });

    response.cookies.set(AUTH_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("[Logout API]", error);

    return NextResponse.json(
      { success: false, message: "Unable to log out." },
      { status: 500 }
    );
  }
}