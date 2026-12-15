
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type HistoryItem = {
  _id: string;
  sessionId: string;
  overallScore: number;
  status: string;
  createdAt: string;
  evaluation: {
    overallAssessment: string;
    insufficientData: boolean;
  };
};

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchHistory() {
      try {
        const response = await fetch("/api/history");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Failed to load interview history.");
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

    fetchHistory();
  }, []);

  if (loading) {
    return <main className="p-8">Loading interview history...</main>;
  }

  if (error) {
    return <main className="p-8 text-red-500">{error}</main>;
  }

  return (
    <main className="min-h-screen bg-background p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Interview History</h1>
        <p className="mt-2 text-muted-foreground">
          Review your previous interviews and evaluation reports.
        </p>

        {history.length === 0 ? (
          <div className="mt-10 rounded-xl border p-8 text-center">
            <h2 className="text-xl font-semibold">
              No interviews yet
            </h2>
            <p className="mt-2 text-muted-foreground">
              Complete your first interview to see it here.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {history.map((item) => (
              <div
                key={item._id}
                className="rounded-xl border bg-card p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>

                    <h2 className="mt-2 text-xl font-semibold">
                      Technical Interview
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.evaluation.insufficientData
                        ? "Insufficient interview data"
                        : "Evaluation completed"}
                    </p>
                  </div>

                  <div className="flex items-center gap-5">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Overall Score
                      </p>
                      <p className="text-2xl font-bold">
                        {item.overallScore}/100
                      </p>
                    </div>

                    <Link
                      href={`/evaluations/${item.sessionId}`}
                      className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                      View Report
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
