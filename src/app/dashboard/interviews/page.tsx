
"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Clock,
  Code2,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type InterviewType = "technical" | "hr";
type Difficulty = "beginner" | "intermediate" | "advanced";
type Duration = 15 | 30;

export default function InterviewSetupPage() {
  const router = useRouter();

  const [interviewType, setInterviewType] =
    useState<InterviewType>("technical");

  const [difficulty, setDifficulty] =
    useState<Difficulty>("beginner");

  const [duration, setDuration] = useState<Duration>(15);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const interviewTypes = [
    {
      id: "technical" as const,
      title: "Technical Interview",
      description: "Test your technical knowledge and problem-solving.",
      icon: Code2,
    },
    {
      id: "hr" as const,
      title: "HR Interview",
      description: "Practice communication and behavioral questions.",
      icon: MessageCircle,
    },
  ];

  const difficulties = [
    { id: "beginner" as const, label: "Beginner" },
    { id: "intermediate" as const, label: "Intermediate" },
    { id: "advanced" as const, label: "Advanced" },
  ];

  const durations: Duration[] = [15, 30];

  async function handleSubmit() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const configuration = {
        type: interviewType,
        difficulty,
        duration,
        experienceLevel: "fresher" as const,
      };

      // Step 1: Validate interview configuration.
      const interviewResponse = await fetch("/api/interviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(configuration),
      });

      const interviewResult = await interviewResponse.json();

      if (!interviewResponse.ok || !interviewResult.success) {
        throw new Error(
          interviewResult.message || "Failed to validate configuration."
        );
      }

      // Step 2: Create a session with the validated configuration.
      const interviewId = crypto.randomUUID();

      const sessionResponse = await fetch("/api/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          interviewId,
          action: "start",
          configuration: interviewResult.data,
        }),
      });

      const sessionResult = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionResult.success) {
        throw new Error(
          sessionResult.message || "Failed to create interview session."
        );
      }

      // Step 3: Save the session ID for the voice interview page.
      sessionStorage.setItem(
        "currentInterviewSessionId",
        sessionResult.data._id
      );

      // Step 4: Navigate to the voice interview.
      router.push("/dashboard/interview");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080B16] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <div className="mt-10">
          <div className="flex items-center gap-2 text-sm font-medium text-violet-400">
            <Sparkles size={17} />
            INTERVIEW CONFIGURATION
          </div>

          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
            Set up your interview
          </h1>

          <p className="mt-3 text-slate-400">
            Customize your practice session before meeting your AI interviewer.
          </p>
        </div>

        {/* Interview Type */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold">1. Select interview type</h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {interviewTypes.map((type) => {
              const Icon = type.icon;
              const selected = interviewType === type.id;

              return (
                <button
                  key={type.id}
                  type="button"
                  disabled={loading}
                  onClick={() => setInterviewType(type.id)}
                  className={`rounded-2xl border p-6 text-left transition ${
                    selected
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-white/10 bg-[#111729] hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                      <Icon size={24} />
                    </div>

                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        selected
                          ? "border-violet-400 bg-violet-400"
                          : "border-slate-500"
                      }`}
                    />
                  </div>

                  <h3 className="mt-5 font-semibold">{type.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {type.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Difficulty */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold">2. Select difficulty</h2>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {difficulties.map((item) => {
              const selected = difficulty === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={loading}
                  onClick={() => setDifficulty(item.id)}
                  className={`rounded-xl border px-4 py-4 text-sm font-medium transition ${
                    selected
                      ? "border-violet-500 bg-violet-500/10 text-violet-300"
                      : "border-white/10 bg-[#111729] text-slate-300 hover:border-white/30"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Duration */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold">3. Select duration</h2>

          <div className="mt-5 grid grid-cols-2 gap-4">
            {durations.map((minutes) => {
              const selected = duration === minutes;

              return (
                <button
                  key={minutes}
                  type="button"
                  disabled={loading}
                  onClick={() => setDuration(minutes)}
                  className={`flex items-center justify-center gap-3 rounded-xl border p-5 transition ${
                    selected
                      ? "border-violet-500 bg-violet-500/10 text-violet-300"
                      : "border-white/10 bg-[#111729] text-slate-300 hover:border-white/30"
                  }`}
                >
                  <Clock size={20} />
                  <span className="font-semibold">{minutes} minutes</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Experience Level */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold">4. Experience level</h2>

          <div className="mt-5 flex items-center gap-4 rounded-xl border border-white/10 bg-[#111729] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <BriefcaseBusiness size={22} />
            </div>

            <div>
              <p className="font-semibold">Fresher</p>
              <p className="mt-1 text-sm text-slate-400">
                Questions suitable for entry-level candidates.
              </p>
            </div>
          </div>
        </section>

        {/* Summary */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#111729] p-6">
          <h2 className="font-semibold">Interview summary</h2>

          <div className="mt-5 grid grid-cols-2 gap-5 text-sm sm:grid-cols-4">
            <div>
              <p className="text-slate-500">Type</p>
              <p className="mt-2 font-medium capitalize">{interviewType}</p>
            </div>

            <div>
              <p className="text-slate-500">Difficulty</p>
              <p className="mt-2 font-medium capitalize">{difficulty}</p>
            </div>

            <div>
              <p className="text-slate-500">Duration</p>
              <p className="mt-2 font-medium">{duration} minutes</p>
            </div>

            <div>
              <p className="text-slate-500">Level</p>
              <p className="mt-2 font-medium">Fresher</p>
            </div>
          </div>
        </section>

        {/* Continue */}
        <div className="mt-8">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating session..." : "Save configuration"}
            {!loading && <ArrowRight size={18} />}
          </button>

          {error && (
            <p className="mt-4 text-center text-sm text-red-400">
              {error}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
