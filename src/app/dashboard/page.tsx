
"use client";

import { useEffect, useState } from "react";
import {
  AudioLines,
  BrainCircuit,
  ChartNoAxesCombined,
  Clock,
  History,
  LayoutDashboard,
  Mic,
  Settings,
  Target,
} from "lucide-react";

type HistoryItem = {
  _id: string;
  overallScore: number;
  status: string;
  evaluation: {
    insufficientData: boolean;
  };
};

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Interviews", icon: Mic, href: "/dashboard/interviews" },
  { label: "History", icon: History, href: "/dashboard/history" },
  { label: "Reports", icon: ChartNoAxesCombined, href: "/dashboard/reports" },
  { label: "Settings", icon: Settings, href: "/dashboard/settings" },
];

export default function DashboardPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const response = await fetch("/api/history");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Failed to fetch history");
        }

        setHistory(result.data);
      } catch (error) {
        console.error("[Dashboard] History fetch failed:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, []);

  const validEvaluations = history.filter(
    (item) =>
      item.status === "completed" &&
      !item.evaluation.insufficientData
  );

  const averageScore =
    validEvaluations.length > 0
      ? (
          validEvaluations.reduce(
            (total, item) => total + item.overallScore,
            0
          ) / validEvaluations.length
        ).toFixed(1)
      : "--";

  const stats = [
    {
      label: "Total Interviews",
      value: loading ? "..." : String(history.length),
      icon: Mic,
    },
    {
      label: "Average Score",
      value: loading ? "..." : averageScore,
      icon: Target,
    },
    {
      label: "Practice Hours",
      value: "--",
      icon: Clock,
    },
  ];

  return (
    <main className="min-h-screen bg-[#080B16] text-white">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0B1020] p-6 md:block">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600">
              <AudioLines size={21} />
            </div>

            <span className="text-xl font-bold">
              Intervue<span className="text-violet-400">AI</span>
            </span>
          </div>

          <p className="mb-4 mt-12 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item, index) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    index === 0
                      ? "bg-violet-600/15 text-violet-300"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-16 rounded-2xl border border-violet-400/20 bg-violet-500/10 p-4">
            <BrainCircuit className="text-violet-300" size={25} />
            <h3 className="mt-3 text-sm font-semibold">
              AI Interview Coach
            </h3>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Practice regularly and improve your interview performance.
            </p>
          </div>
        </aside>

        {/* Main content */}
        <section className="min-w-0 flex-1 p-6 sm:p-10">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-400">
                Workspace / Overview
              </p>
              <h1 className="mt-2 text-3xl font-bold">
                Dashboard
              </h1>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
              Welcome, Candidate
            </div>
          </header>

          <div className="mt-10">
            <h2 className="text-xl font-semibold">
              Welcome to Intervue AI!
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Your journey towards interview confidence starts here.
            </p>
          </div>

          {/* Statistics */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-[#111729] p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">
                      {stat.label}
                    </p>
                    <Icon className="text-violet-400" size={21} />
                  </div>

                  <p className="mt-5 text-3xl font-bold">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Start interview */}
          <div className="mt-8 rounded-2xl border border-violet-400/20 bg-gradient-to-r from-violet-600/15 to-blue-600/10 p-7 sm:p-9">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-violet-300">
                  READY TO PRACTICE?
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  Start your first interview
                </h2>

                <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
                  Choose your interview type and experience a realistic
                  AI-powered interview session.
                </p>
              </div>

              <a
                href="/dashboard/interviews"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500"
              >
                <Mic size={18} />
                Start interview
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
