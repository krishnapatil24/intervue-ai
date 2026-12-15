
import { z } from "zod";

export const interviewSchema = z.object({
  type: z.enum(["technical", "hr"]),

  difficulty: z.enum([
    "beginner",
    "intermediate",
    "advanced",
  ]),

  duration: z.union([
    z.literal(15),
    z.literal(30),
  ]),

  experienceLevel: z.literal("fresher"),
});

export type InterviewInput = z.infer<
  typeof interviewSchema
>;
