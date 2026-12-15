
import type { EvaluationOutput } from "./evaluation.schema";

export type EvaluationStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export type InterviewEvaluation = {
  _id: string;
  sessionId: string;
  interviewId: string;

  overallScore: number;

  evaluation: EvaluationOutput;

  status: EvaluationStatus;

  createdAt: Date;
  updatedAt: Date;
};

