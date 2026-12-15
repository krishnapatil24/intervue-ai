"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, FileText, Mic } from "lucide-react";

import DashboardSidebar from "../../components/layout/dashboard-sidebar";
import type {
  DashboardHistoryItem,
  HistoryApiResponse,
} from "../../features/dashboard/dashboard.types";
import type { SessionStatus } from "../../features/interview/session.types";

type HistoryFilter = "all" | SessionStatus;

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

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
          throw new Error(result.message || "Failed to load interview history.");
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
    const matchesFilter = filter === "all" || item.status === filter;

    const searchableText = [
      item.configuration.type,
      item.configuration.difficulty,
      item.status,
      item.interviewId,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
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
              placeholder="Search by interview type or difficulty..."
              className="w-full rounded-xl border border-white/10 bg-[#111729] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
            />
          </div>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as HistoryFilter)
            }
            className="rounded-xl border border-white/10 bg-[#111729] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="in_progress">In progress</option>
            <option value="scheduled">Scheduled</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </section>

        <div className="mt-5 flex items-center justify-between text-sm text-slate-400">
          <span>{filteredHistory.length} interview(s) found</span>
        </div>

        {loading ? (
          <p className="mt-8 text-slate-400">Loading interview history...</p>
        ) : error ? (
          <div className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            {error}
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#111729] p-10 text-center">
            <Mic className="mx-auto text-violet-400" size={34} />
            <h2 className="mt-4 text-xl font-semibold">
              {history.length === 0
                ? "No interviews yet"
                : "No matching interviews"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {history.length === 0
                ? "Complete your first interview to see it here."
                : "Try changing your search or filter."}
            </p>

            {history.length === 0 && (
              <Link
                href="/dashboard/interviews"
                className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
              >
                Start Interview
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filteredHistory.map((item) => (
              <HistoryCard key={item.sessionId} item={item} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function HistoryCard({ item }: { item: DashboardHistoryItem }) {
  const statusStyle =
    item.status === "completed"
      ? "bg-emerald-500/10 text-emerald-300"
      : item.status === "in_progress"
        ? "bg-blue-500/10 text-blue-300"
        : item.status === "cancelled"
          ? "bg-red-500/10 text-red-300"
          : "bg-amber-500/10 text-amber-300";

  return (
    <article className="rounded-2xl border border-white/10 bg-[#111729] p-5">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold capitalize">
              {item.configuration.type} Interview
            </h2>

            <span
              className={`rounded-full px-3 py-1 text-xs capitalize ${statusStyle}`}
            >
              {item.status.replace("_", " ")}
            </span>
          </div>

          <p className="mt-2 text-sm capitalize text-slate-400">
            {item.configuration.difficulty} ·{" "}
            {item.configuration.duration} minutes ·{" "}
            {formatDate(item.createdAt)}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {item.evaluation
              ? "Evaluation available"
              : "Evaluation not available"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          {item.overallScore !== null && (
            <div>
              <p className="text-xs text-slate-400">Overall Score</p>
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
            <span className="text-xs text-slate-500">No report</span>
          )}
        </div>
      </div>
    </article>
  );
}