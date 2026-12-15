import "server-only";

import clientPromise from "../../lib/mongodb";

import type {
  InterviewSession,
  TranscriptEntry,
} from "./session.types";

async function getSessionsCollection() {
  const client = await clientPromise;

  return client
    .db("intervue_ai")
    .collection<InterviewSession>("interview_sessions");
}

export async function saveSession(
  session: InterviewSession
): Promise<InterviewSession> {
  const collection = await getSessionsCollection();

  await collection.replaceOne(
    { _id: session._id },
    session,
    { upsert: true }
  );

  return session;
}

export async function findSession(
  sessionId: string
): Promise<InterviewSession | null> {
  const collection = await getSessionsCollection();

  return collection.findOne({ _id: sessionId });
}

export async function findAllSessions(): Promise<InterviewSession[]> {
  const collection = await getSessionsCollection();

  return collection.find({}).sort({ createdAt: -1 }).toArray();
}

export async function findAllSessionsByUserId(
  userId: string
): Promise<InterviewSession[]> {
  const collection = await getSessionsCollection();

  return collection
    .find({ userId })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function replaceTranscript(
  sessionId: string,
  transcript: TranscriptEntry[]
): Promise<InterviewSession | null> {
  const collection = await getSessionsCollection();

  await collection.updateOne(
    { _id: sessionId },
    {
      $set: {
        transcript,
        updatedAt: new Date(),
      },
    }
  );

  return collection.findOne({ _id: sessionId });
}