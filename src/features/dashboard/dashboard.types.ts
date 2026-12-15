import type {
  InterviewConfiguration,
  SessionStatus,
} from "../interview/session.types";

import type { EvaluationOutput } from "../evaluation/evaluation.schema";

export type DashboardHistoryItem = {
  _id: string;
  sessionId: string;
  interviewId: string;
  configuration: InterviewConfiguration;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  overallScore: number | null;
  evaluationStatus: string | null;
  evaluation: EvaluationOutput | null;
};

export type DashboardStats = {
  totalInterviews: number;
  completedInterviews: number;
  inProgressInterviews: number;
  averageScore: number | null;
};

export type HistoryApiResponse = {
  success: boolean;
  count: number;
  data: DashboardHistoryItem[];
  stats: DashboardStats;
  message?: string;
};