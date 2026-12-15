"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Brain,
  Lightbulb,
  MessageSquare,
  Target,
  TrendingUp,
} from "lucide-react";

import DashboardSidebar from "../../../components/layout/dashboard-sidebar";
import type {
  DashboardHistoryItem,
  HistoryApiResponse,
} from "../../../features/dashboard/dashboard.types";
import type { EvaluationOutput } from "../../../features/evaluation/evaluation.schema";

export default function ReportsPage() {
  const [history, setHistory] = useState<DashboardHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReports() {
      try {
        const response = await fetch("/api/history", {
          cache: "no-store",
        });

        const result: HistoryApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load reports.");
        }

        setHistory(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, []);

  const validEvaluations = history.filter(
    (item) =>
      item.evaluationStatus === "completed" &&
      item.evaluation !== null &&
      !item.evaluation.insufficientData
  );

  const averageFor = (key: keyof EvaluationOutput["scores"]) => {
    if (validEvaluations.length === 0) return 0;

    return (
      validEvaluations.reduce(
        (total, item) => total + (item.evaluation?.scores[key] ?? 0),
        0
      ) / validEvaluations.length
    );
  };

  const averageOverall =
    validEvaluations.length > 0
      ? validEvaluations.reduce(
          (total, item) => total + (item.overallScore ?? 0),
          0
        ) / validEvaluations.length
      : 0;

  const metrics = [
    {
      label: "Technical Accuracy",
      value: averageFor("technicalAccuracy"),
      icon: Target,
    },
    {
      label: "Conceptual Understanding",
      value: averageFor("conceptualUnderstanding"),
      icon: Brain,
    },
    {
      label: "Problem Solving",
      value: averageFor("problemSolving"),
      icon: Lightbulb,
    },
    {
      label: "Communication",
      value: averageFor("communication"),
      icon: MessageSquare,
    },
  ];

  return (
    <div className="min-h-screen bg-[#080B16] text-white md:flex">
      <DashboardSidebar />

      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        <header>
          <p className="text-sm text-slate-400">Workspace / Reports</p>
          <h1 className="mt-2 text-3xl font-bold">Performance Analytics</h1>
          <p className="mt-2 text-sm text-slate-400">
            Understand your strengths and track your interview progress.
          </p>
        </header>

        {loading ? (
          <p className="mt-8 text-slate-400">Loading performance reports...</p>
        ) : error ? (
          <div className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            {error}
          </div>
        ) : validEvaluations.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#111729] p-10 text-center">
            <BarChart3 className="mx-auto text-violet-400" size={36} />
            <h2 className="mt-4 text-xl font-semibold">
              No performance data yet
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Complete an interview with enough conversation data to view
              your performance analytics.
            </p>
            <Link
              href="/dashboard/interviews"
              className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
            >
              Start Interview
            </Link>
          </div>
        ) : (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#111729] p-6">
                <div className="flex items-center gap-3 text-slate-400">
                  <TrendingUp className="text-violet-400" size={21} />
                  <span className="text-sm">Average Overall Score</span>
                </div>
                <p className="mt-4 text-4xl font-bold text-violet-300">
                  {averageOverall.toFixed(1)}
                  <span className="text-base text-slate-500">/100</span>
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111729] p-6">
                <div className="flex items-center gap-3 text-slate-400">
                  <BarChart3 className="text-violet-400" size={21} />
                  <span className="text-sm">Evaluated Interviews</span>
                </div>
                <p className="mt-4 text-4xl font-bold">
                  {validEvaluations.length}
                </p>
              </div>
            </section>

            <section className="mt-9">
              <h2 className="text-xl font-semibold">
                Performance Breakdown
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Average scores across evaluated interviews with sufficient
                data.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {metrics.map((metric) => {
                  const Icon = metric.icon;

                  return (
                    <div
                      key={metric.label}
                      className="rounded-2xl border border-white/10 bg-[#111729] p-6"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Icon className="text-violet-400" size={21} />
                          <p className="text-sm text-slate-300">
                            {metric.label}
                          </p>
                        </div>
                        <span className="font-bold">
                          {metric.value.toFixed(1)}
                        </span>
                      </div>

                      <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-violet-500"
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min(100, metric.value)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mt-9">
              <h2 className="text-xl font-semibold">Evaluation Reports</h2>

              <div className="mt-5 space-y-3">
                {validEvaluations.map((item) => (
                  <div
                    key={item.sessionId}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#111729] p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-semibold capitalize">
                        {item.configuration.type} Interview
                      </h3>
                      <p className="mt-1 text-sm capitalize text-slate-400">
                        {item.configuration.difficulty} ·{" "}
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <p className="text-xl font-bold text-violet-300">
                        {item.overallScore?.toFixed(1) ?? "—"}/100
                      </p>

                      <Link
                        href={`/evaluations/${item.sessionId}`}
                        className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500"
                      >
                        View Report
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}