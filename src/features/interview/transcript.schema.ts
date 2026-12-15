
import { z } from "zod";

export const transcriptEntrySchema = z.object({
  role: z.enum(["assistant", "user"]),
  text: z.string().trim().min(1, "Transcript text is required"),
  timestamp: z.string().datetime().transform((value) => new Date(value)),
});

export const transcriptSchema = z.object({
  interviewId: z.string().min(1, "Interview ID is required"),
  transcript: z.array(transcriptEntrySchema),
});

export type TranscriptInput = z.infer<typeof transcriptSchema>;
