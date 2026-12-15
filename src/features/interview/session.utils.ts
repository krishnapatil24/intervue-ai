
import type {
  InterviewSession,
  SessionStatus,
} from "./session.types";

const allowedTransitions: Record<
  SessionStatus,
  SessionStatus[]
> = {
  scheduled: ["in_progress", "cancelled"],
  in_progress: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function canTransitionSession(
  currentStatus: SessionStatus,
  nextStatus: SessionStatus
): boolean {
  return allowedTransitions[currentStatus].includes(nextStatus);
}

export function transitionSession(
  session: InterviewSession,
  nextStatus: SessionStatus
): InterviewSession {
  if (!canTransitionSession(session.status, nextStatus)) {
    throw new Error(
      `Invalid session transition: ${session.status} -> ${nextStatus}`
    );
  }

  const now = new Date();

  return {
    ...session,
    status: nextStatus,
    startedAt:
      nextStatus === "in_progress"
        ? now
        : session.startedAt,
    completedAt:
      nextStatus === "completed"
        ? now
        : session.completedAt,
    cancelledAt:
      nextStatus === "cancelled"
        ? now
        : session.cancelledAt,
    updatedAt: now,
  };
}
