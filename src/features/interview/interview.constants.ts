
export const INTERVIEW_TYPES = [
  {
    label: "Technical",
    value: "technical",
    description: "Programming and technical knowledge",
  },
  {
    label: "HR",
    value: "hr",
    description: "Communication and behavioral questions",
  },
] as const;

export const INTERVIEW_DIFFICULTIES = [
  {
    label: "Beginner",
    value: "beginner",
  },
  {
    label: "Intermediate",
    value: "intermediate",
  },
  {
    label: "Advanced",
    value: "advanced",
  },
] as const;

export const INTERVIEW_DURATIONS = [
  {
    label: "15 Minutes",
    value: 15,
  },
  {
    label: "30 Minutes",
    value: 30,
  },
] as const;

export const EXPERIENCE_LEVEL = "fresher" as const;
