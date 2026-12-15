import "server-only";

import clientPromise from "../../lib/mongodb";
import type { AuthSession, AuthUser } from "./auth.types";

async function getDatabase() {
  const client = await clientPromise;
  return client.db("intervue_ai");
}

let indexesPromise: Promise<void> | undefined;

async function ensureAuthIndexes() {
  if (!indexesPromise) {
    indexesPromise = (async () => {
      const db = await getDatabase();

      await Promise.all([
        db.collection<AuthUser>("users").createIndex(
          { email: 1 },
          { unique: true }
        ),
        db.collection<AuthSession>("auth_sessions").createIndex(
          { expiresAt: 1 },
          { expireAfterSeconds: 0 }
        ),
      ]);
    })();
  }

  await indexesPromise;
}

export async function findUserByEmail(
  email: string
): Promise<AuthUser | null> {
  await ensureAuthIndexes();
  const db = await getDatabase();

  return db.collection<AuthUser>("users").findOne({ email });
}

export async function findUserById(
  userId: string
): Promise<AuthUser | null> {
  const db = await getDatabase();

  return db.collection<AuthUser>("users").findOne({ _id: userId });
}

export async function createUser(user: AuthUser): Promise<void> {
  await ensureAuthIndexes();
  const db = await getDatabase();

  await db.collection<AuthUser>("users").insertOne(user);
}

export async function updateUserName(
  userId: string,
  name: string
): Promise<AuthUser | null> {
  const db = await getDatabase();

  await db.collection<AuthUser>("users").updateOne(
    { _id: userId },
    {
      $set: {
        name,
        updatedAt: new Date(),
      },
    }
  );

  return findUserById(userId);
}

export async function createAuthSession(
  session: AuthSession
): Promise<void> {
  await ensureAuthIndexes();
  const db = await getDatabase();

  await db.collection<AuthSession>("auth_sessions").insertOne(session);
}

export async function findAuthSession(
  tokenHash: string
): Promise<AuthSession | null> {
  await ensureAuthIndexes();
  const db = await getDatabase();

  return db.collection<AuthSession>("auth_sessions").findOne({
    _id: tokenHash,
  });
}

export async function deleteAuthSession(
  tokenHash: string
): Promise<void> {
  const db = await getDatabase();

  await db.collection<AuthSession>("auth_sessions").deleteOne({
    _id: tokenHash,
  });
}