
export type SessionStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export type TranscriptEntry = {
  role: "assistant" | "user";
  text: string;
  timestamp: Date;
};

export type InterviewConfiguration = {
  type: "technical" | "hr";
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: 15 | 30;
  experienceLevel: "fresher";
};

export type InterviewSession = {
  _id: string;
  interviewId: string;
  userId: string;
  configuration: InterviewConfiguration;
  status: SessionStatus;

  transcript: TranscriptEntry[];

  startedAt: Date | null;
  completedAt: Date | null;
  cancelledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};
