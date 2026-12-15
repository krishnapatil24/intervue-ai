import "server-only";

import {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";

import { cookies } from "next/headers";

import {
  createAuthSession,
  deleteAuthSession,
  findAuthSession,
  findUserById,
} from "./auth.repository";

import { toPublicUser } from "./auth.types";

export const AUTH_COOKIE_NAME = "intervue_session";

export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const PASSWORD_KEY_LENGTH = 64;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, PASSWORD_KEY_LENGTH, (error, key) => {
      if (error) {
        reject(error);
      } else {
        resolve(key as Buffer);
      }
    });
  });
}

export async function hashPassword(
  password: string
): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt);

  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const [salt, storedKeyHex] = storedHash.split(":");

  if (!salt || !storedKeyHex) {
    return false;
  }

  try {
    const storedKey = Buffer.from(storedKeyHex, "hex");

    if (storedKey.length !== PASSWORD_KEY_LENGTH) {
      return false;
    }

    const derivedKey = await deriveKey(password, salt);

    return timingSafeEqual(storedKey, derivedKey);
  } catch {
    return false;
  }
}

export async function createUserSession(userId: string) {
  const token = randomBytes(32).toString("base64url");

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_SECONDS * 1000
  );

  await createAuthSession({
    _id: hashToken(token),
    userId,
    expiresAt,
    createdAt: new Date(),
  });

  return { token, expiresAt };
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const tokenHash = hashToken(token);
  const session = await findAuthSession(tokenHash);

  if (!session || session.expiresAt <= new Date()) {
    if (session) {
      await deleteAuthSession(tokenHash);
    }

    return null;
  }

  const user = await findUserById(session.userId);

  if (!user) {
    await deleteAuthSession(tokenHash);
    return null;
  }

  return toPublicUser(user);
}

export async function revokeUserSession(token: string) {
  await deleteAuthSession(hashToken(token));
}