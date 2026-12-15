import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";

import {
  createUser,
} from "../../../../features/auth/auth.repository";

import {
  createUserSession,
  hashPassword,
  AUTH_COOKIE_NAME,
} from "../../../../features/auth/auth.service";

import { toPublicUser } from "../../../../features/auth/auth.types";

import type { AuthUser } from "../../../../features/auth/auth.types";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid registration details." },
        { status: 400 }
      );
    }

    const { name, email, password } = validation.data;

    const now = new Date();

    const user: AuthUser = {
      _id: randomUUID(),
      name,
      email,
      passwordHash: await hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };

    await createUser(user);

    const { token, expiresAt } = await createUserSession(user._id);

    const response = NextResponse.json(
      {
        success: true,
        message: "Account created successfully.",
        data: { user: toPublicUser(user) },
      },
      { status: 201 }
    );

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { success: false, message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    console.error("[Register API]", error);

    return NextResponse.json(
      { success: false, message: "Unable to create account." },
      { status: 500 }
    );
  }
}