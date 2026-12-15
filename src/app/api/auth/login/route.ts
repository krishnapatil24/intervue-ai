import { NextResponse } from "next/server";
import { z } from "zod";

import { findUserByEmail } from "../../../../features/auth/auth.repository";

import {
  createUserSession,
  verifyPassword,
  AUTH_COOKIE_NAME,
} from "../../../../features/auth/auth.service";

import { toPublicUser } from "../../../../features/auth/auth.types";

const loginSchema = z.object({
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    const user = await findUserByEmail(email);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { token, expiresAt } = await createUserSession(user._id);

    const response = NextResponse.json({
      success: true,
      message: "Login successful.",
      data: { user: toPublicUser(user) },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    console.error("[Login API]", error);

    return NextResponse.json(
      { success: false, message: "Unable to log in." },
      { status: 500 }
    );
  }
}