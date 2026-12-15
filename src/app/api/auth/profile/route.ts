import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "../../../../features/auth/auth.service";
import { updateUserName } from "../../../../features/auth/auth.repository";
import { toPublicUser } from "../../../../features/auth/auth.types";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = profileSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Name must contain 2–80 characters." },
        { status: 400 }
      );
    }

    const updatedUser = await updateUserName(
      user._id,
      validation.data.name
    );

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      data: { user: toPublicUser(updatedUser) },
    });
  } catch (error) {
    console.error("[Profile API]", error);

    return NextResponse.json(
      { success: false, message: "Unable to update profile." },
      { status: 500 }
    );
  }
}