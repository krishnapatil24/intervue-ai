
import { describe, expect, it } from "vitest";
import {
  canTransitionSession,
  transitionSession,
} from "./session.utils";
import type { InterviewSession } from "./session.types";

const mockSession: InterviewSession = {
  transcript: [],
  _id: "session123",
  interviewId: "interview123",
  userId: "user123",

  configuration: {
    type: "technical",
    difficulty: "beginner",
    duration: 15,
    experienceLevel: "fresher",
  },

  status: "scheduled",
  startedAt: null,
  completedAt: null,
  cancelledAt: null,
  createdAt: new Date("2026-12-15T10:00:00Z"),
  updatedAt: new Date("2026-12-15T10:00:00Z"),
};

describe("Interview session lifecycle", () => {
  it("allows a scheduled session to start", () => {
    expect(
      canTransitionSession("scheduled", "in_progress")
    ).toBe(true);
  });

  it("rejects starting a completed session", () => {
    expect(
      canTransitionSession("completed", "in_progress")
    ).toBe(false);
  });

  it("updates the session when started", () => {
    const updated = transitionSession(
      mockSession,
      "in_progress"
    );

    expect(updated.status).toBe("in_progress");
    expect(updated.startedAt).toBeInstanceOf(Date);
  });
});
