
import { z } from "zod";

export const sessionSchema = z.object({
  interviewId: z.string().min(1, "Interview ID is required"),

  action: z.enum(["start", "complete", "cancel"]),

  configuration: z.object({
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
  }).optional(),
});

export type SessionInput = z.infer<typeof sessionSchema>;
