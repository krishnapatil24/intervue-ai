
import { z } from "zod";

const scoreSchema = z.number().min(0).max(100);

export const evaluationSchema = z.object({
  scores: z.object({
    technicalAccuracy: scoreSchema,
    conceptualUnderstanding: scoreSchema,
    problemSolving: scoreSchema,
    communication: scoreSchema,
  }),

  questionEvaluations: z.array(
    z.object({
      question: z.string(),
      candidateAnswer: z.string(),
      score: scoreSchema,
      feedback: z.string(),
      improvementSuggestion: z.string(),
    })
  ),

  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  improvementSuggestions: z.array(z.string()),

  overallAssessment: z.string(),

  insufficientData: z.boolean(),
});

export type EvaluationOutput = z.infer<
  typeof evaluationSchema
>;
