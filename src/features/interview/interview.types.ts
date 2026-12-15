
import type { InterviewInput } from "./interview.schema";

export type InterviewStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export type Interview = InterviewInput & {
  _id: string;
  userId: string;
  status: InterviewStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type InterviewSummary = {
  totalInterviews: number;
  completedInterviews: number;
  averageScore: number;
};
