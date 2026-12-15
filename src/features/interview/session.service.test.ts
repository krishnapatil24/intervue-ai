
import { describe, expect, it } from "vitest";
import { createInterviewSession } from "./session.service";

const configuration = {
  type: "technical" as const,
  difficulty: "beginner" as const,
  duration: 15 as const,
  experienceLevel: "fresher" as const,
};

describe("Interview session creation", () => {
  it("creates a session with the correct initial values", () => {
    const session = createInterviewSession(
      "interview123",
      "user123",
      configuration
    );

    expect(session.interviewId).toBe("interview123");
    expect(session.userId).toBe("user123");
    expect(session.configuration).toEqual(configuration);
    expect(session.status).toBe("scheduled");
    expect(session.startedAt).toBeNull();
    expect(session.completedAt).toBeNull();
    expect(session.cancelledAt).toBeNull();
    expect(session._id).toBeTruthy();
  });

  it("generates unique IDs for different sessions", () => {
    const first = createInterviewSession(
      "interview123",
      "user123",
      configuration
    );

    const second = createInterviewSession(
      "interview123",
      "user123",
      configuration
    );

    expect(first._id).not.toBe(second._id);
  });
});
