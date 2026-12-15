
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Evaluation = {
  overallScore: number;
  evaluation: {
    scores: {
      technicalAccuracy: number;
      conceptualUnderstanding: number;
      problemSolving: number;
      communication: number;
    };
    questionEvaluations: {
      question: string;
      candidateAnswer: string;
      score: number;
      feedback: string;
      improvementSuggestion: string;
    }[];
    strengths: string[];
    weaknesses: string[];
    improvementSuggestions: string[];
    overallAssessment: string;
    insufficientData: boolean;
  };
};

function EvaluationContent() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params.sessionId;

  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEvaluation() {
      try {
        const response = await fetch(
          `/api/evaluations/${sessionId}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load evaluation."
          );
        }

        setEvaluation(result.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchEvaluation();
  }, [sessionId]);

  if (loading) {
    return (
      <main className="p-10 text-center text-white">
        Loading evaluation...
      </main>
    );
  }

  if (error || !evaluation) {
    return (
      <main className="p-10 text-center text-white">
        <h1 className="text-xl font-bold">Evaluation unavailable</h1>
        <p className="mt-2 text-red-500">{error}</p>
      </main>
    );
  }

  const details = evaluation.evaluation;

  const scoreItems = [
    ["Technical Accuracy", details.scores.technicalAccuracy],
    ["Conceptual Understanding", details.scores.conceptualUnderstanding],
    ["Problem Solving", details.scores.problemSolving],
    ["Communication", details.scores.communication],
  ] as const;

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <p className="text-sm text-blue-400">INTERVUE AI</p>
          <h1 className="mt-2 text-3xl font-bold">
            Interview Evaluation
          </h1>
          <p className="mt-2 text-slate-400">
            Your performance report and personalized feedback.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <p className="text-slate-400">Overall Score</p>
          <p className="mt-3 text-6xl font-bold text-blue-400">
            {evaluation.overallScore}
            <span className="text-2xl text-slate-400">/100</span>
          </p>
        </section>

        {details.insufficientData && (
          <section className="rounded-xl border border-yellow-700 bg-yellow-950/30 p-5 text-yellow-300">
            The interview contained insufficient information for a
            reliable evaluation. Treat these scores as preliminary.
          </section>
        )}

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">
            Performance Breakdown
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {scoreItems.map(([label, score]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="flex justify-between gap-3">
                  <span className="text-slate-300">{label}</span>
                  <span className="font-bold">{score}/100</span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">
            Question-wise Evaluation
          </h2>

          {details.questionEvaluations.map((item, index) => (
            <article
              key={index}
              className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <div className="flex justify-between gap-4">
                <h3 className="font-semibold">
                  Question {index + 1}: {item.question}
                </h3>
                <span className="shrink-0 text-blue-400">
                  {item.score}/100
                </span>
              </div>

              <div>
                <p className="text-sm text-slate-400">Your Answer</p>
                <p className="mt-1">{item.candidateAnswer}</p>
              </div>

              <div>
                <p className="text-sm text-slate-400">Feedback</p>
                <p className="mt-1">{item.feedback}</p>
              </div>

              <div>
                <p className="text-sm text-slate-400">
                  Suggested Improvement
                </p>
                <p className="mt-1 text-green-400">
                  {item.improvementSuggestion}
                </p>
              </div>
            </article>
          ))}
        </section>

        {[
          ["Strengths", details.strengths],
          ["Weaknesses", details.weaknesses],
          ["Improvement Suggestions", details.improvementSuggestions],
        ].map(([heading, items]) => (
          <section key={heading as string}>
            <h2 className="mb-3 text-xl font-semibold">{heading}</h2>
            <ul className="list-disc space-y-2 pl-6 text-slate-300">
              {(items as string[]).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>
        ))}

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Overall Assessment</h2>
          <p className="mt-3 leading-7 text-slate-300">
            {details.overallAssessment}
          </p>
        </section>
      </div>
    </main>
  );
}

export default function EvaluationPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 p-10 text-center text-white">
          Loading evaluation page...
        </main>
      }
    >
      <EvaluationContent />
    </Suspense>
  );
}
