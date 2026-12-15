
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, FileText, Mic } from "lucide-react";

import DashboardSidebar from "../../../components/layout/dashboard-sidebar";
import type {
  DashboardHistoryItem,
  HistoryApiResponse,
} from "../../../features/dashboard/dashboard.types";
import type { SessionStatus } from "../../../features/interview/session.types";

type HistoryFilter = "all" | SessionStatus;

export default function HistoryPage() {
  const [history, setHistory] = useState<DashboardHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<HistoryFilter>("all");

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await fetch("/api/history", {
          cache: "no-store",
        });

        const result: HistoryApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load history.");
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

    loadHistory();
  }, []);

  const filteredHistory = history.filter((item) => {
    const matchesFilter =
      filter === "all" || item.status === filter;

    const text = [
      item.configuration.type,
      item.configuration.difficulty,
      item.status,
    ].join(" ").toLowerCase();

    return matchesFilter && text.includes(search.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[#080B16] text-white md:flex">
      <DashboardSidebar />

      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        <header>
          <p className="text-sm text-slate-400">Workspace / History</p>
          <h1 className="mt-2 text-3xl font-bold">Interview History</h1>
          <p className="mt-2 text-sm text-slate-400">
            Review your previous interviews and evaluation reports.
          </p>
        </header>

        <section className="mt-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search interviews..."
              className="w-full rounded-xl border border-white/10 bg-[#111729] py-3 pl-11 pr-4 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as HistoryFilter)
            }
            className="rounded-xl border border-white/10 bg-[#111729] px-4 py-3 text-sm outline-none"
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="in_progress">In progress</option>
            <option value="scheduled">Scheduled</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </section>

        <p className="mt-5 text-sm text-slate-400">
          {filteredHistory.length} interview(s) found
        </p>

        {loading ? (
          <p className="mt-8 text-slate-400">Loading history...</p>
        ) : error ? (
          <p className="mt-8 text-red-400">{error}</p>
        ) : filteredHistory.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#111729] p-8 text-center">
            <Mic className="mx-auto text-violet-400" size={32} />
            <h2 className="mt-4 text-xl font-semibold">
              No matching interviews
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Try another search or start a new interview.
            </p>
            <Link
              href="/dashboard/interviews"
              className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold"
            >
              Start Interview
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filteredHistory.map((item) => (
              <article
                key={item.sessionId}
                className="rounded-2xl border border-white/10 bg-[#111729] p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-semibold capitalize">
                      {item.configuration.type} Interview
                    </h2>

                    <p className="mt-2 text-sm capitalize text-slate-400">
                      {item.configuration.difficulty} ·{" "}
                      {item.configuration.duration} minutes
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>

                    <p className="mt-2 text-xs capitalize text-slate-400">
                      Status: {item.status.replace("_", " ")}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {!item.evaluation
                        ? "Evaluation not available"
                        : item.evaluation.insufficientData
                          ? "Insufficient interview data"
                          : "Evaluation completed"}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    {item.overallScore !== null && (
                      <div>
                        <p className="text-xs text-slate-400">Score</p>
                        <p className="text-2xl font-bold text-violet-300">
                          {item.overallScore}/100
                        </p>
                      </div>
                    )}

                    {item.evaluation ? (
                      <Link
                        href={`/evaluations/${item.sessionId}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500"
                      >
                        <FileText size={16} />
                        Report
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-500">
                        No report
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
