
import { randomUUID } from "node:crypto";
import type {
  InterviewSession,
  InterviewConfiguration,
} from "./session.types";

export function createInterviewSession(
  interviewId: string,
  userId: string,
  configuration: InterviewConfiguration
): InterviewSession {
  const now = new Date();

  return {
    _id: randomUUID(),
    interviewId,
    userId,
    configuration,
    status: "scheduled",

    transcript: [],

    startedAt: null,
    completedAt: null,
    cancelledAt: null,
    createdAt: now,
    updatedAt: now,
  };
}
