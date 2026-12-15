
import { z } from "zod";

export const sessionSchema = z.object({
  interviewId: z.string().min(1, "Interview ID is required"),

  action: z.enum(["start", "complete", "cancel"]),
});

export type SessionInput = z.infer<typeof sessionSchema>;
