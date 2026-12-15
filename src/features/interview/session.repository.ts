
import type {
  InterviewSession,
  TranscriptEntry,
} from "./session.types";

// Temporary in-memory storage for development.
// Replace this repository with MongoDB later.

const globalForSessions = globalThis as typeof globalThis & {
  sessionStore?: Map<string, InterviewSession>;
};

const sessionStore =
  globalForSessions.sessionStore ??
  new Map<string, InterviewSession>();

globalForSessions.sessionStore = sessionStore;

export function saveSession(
  session: InterviewSession
): InterviewSession {
  sessionStore.set(session._id, session);
  return session;
}

export function findSession(
  sessionId: string
): InterviewSession | undefined {
  return sessionStore.get(sessionId);
}

export function replaceTranscript(
  sessionId: string,
  transcript: TranscriptEntry[]
): InterviewSession | undefined {
  const session = sessionStore.get(sessionId);

  if (!session) {
    return undefined;
  }

  const updatedSession: InterviewSession = {
    ...session,
    transcript,
    updatedAt: new Date(),
  };

  sessionStore.set(sessionId, updatedSession);

  return updatedSession;
}
