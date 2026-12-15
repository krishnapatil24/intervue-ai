
"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Target,
  Brain,
  MessageSquare,
  Lightbulb,
} from "lucide-react";

type Evaluation = {
  _id: string;
  overallScore: number;
  status: string;
  createdAt: string;
  evaluation: {
    scores: {
      technicalAccuracy: number;
      conceptualUnderstanding: number;
      problemSolving: number;
      communication: number;
    };
    insufficientData: boolean;
  };
};

export default function ReportsPage() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReports() {
      try {
        const response = await fetch("/api/history");
        const result = await response.json();

        if (response.ok && result.success) {
          setEvaluations(result.data);
        }
      } catch (error) {
        console.error("[Reports] Failed to load:", error);
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, []);

  const validEvaluations = evaluations.filter(
    (item) =>
      item.status === "completed" &&
      !item.evaluation.insufficientData
  );

  const average = (key: keyof Evaluation["evaluation"]["scores"]) => {
    if (!validEvaluations.length) return 0;

    return (
      validEvaluations.reduce(
        (total, item) => total + item.evaluation.scores[key],
        0
      ) / validEvaluations.length
    );
  };

  const metrics = [
    {
      label: "Technical Accuracy",
      value: average("technicalAccuracy"),
      icon: Target,
    },
    {
      label: "Conceptual Understanding",
      value: average("conceptualUnderstanding"),
      icon: Brain,
    },
    {
      label: "Problem Solving",
      value: average("problemSolving"),
      icon: Lightbulb,
    },
    {
      label: "Communication",
      value: average("communication"),
      icon: MessageSquare,
    },
  ];

  return (
    <main className="min-h-screen bg-[#080B16] p-6 text-white sm:p-10">
      <div className="mx-auto max-w-6xl">
        <header>
          <p className="text-sm text-slate-400">Workspace / Reports</p>
          <h1 className="mt-2 text-3xl font-bold">Performance Analytics</h1>
          <p className="mt-2 text-sm text-slate-400">
            Track your technical interview performance.
          </p>
        </header>

        {loading ? (
          <p className="mt-10 text-slate-400">Loading analytics...</p>
        ) : validEvaluations.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#111729] p-8 text-center">
            <BarChart3 className="mx-auto text-violet-400" size={35} />
            <h2 className="mt-4 text-xl font-semibold">
              No performance data yet
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Complete a technical interview to view your analytics.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-white/10 bg-[#111729] p-6"
                  >
                    <Icon className="text-violet-400" size={23} />
                    <p className="mt-5 text-sm text-slate-400">
                      {metric.label}
                    </p>
                    <p className="mt-2 text-3xl font-bold">
                      {metric.value.toFixed(1)}
                      <span className="text-sm text-slate-500">/100</span>
                    </p>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <section className="mt-8 rounded-2xl border border-white/10 bg-[#111729] p-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="text-violet-400" size={23} />
                <h2 className="text-xl font-semibold">
                  Interview Performance
                </h2>
              </div>

              <div className="mt-6 space-y-4">
                {validEvaluations.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-4 border-b border-white/10 pb-4 last:border-0"
                  >
                    <div>
                      <p className="font-medium">Technical Interview</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-xl font-bold text-violet-300">
                      {item.overallScore.toFixed(1)}/100
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
