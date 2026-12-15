
import { randomUUID } from "node:crypto";
import type { InterviewSession } from "./session.types";

export function createInterviewSession(
  interviewId: string,
  userId: string
): InterviewSession {
  const now = new Date();

  return {
    _id: randomUUID(),
    interviewId,
    userId,
    status: "scheduled",
    startedAt: null,
    completedAt: null,
    cancelledAt: null,
    createdAt: now,
    updatedAt: now,
  };
}
