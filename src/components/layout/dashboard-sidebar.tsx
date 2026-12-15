"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Settings } from "lucide-react";
import {
  AudioLines,
  BrainCircuit,
  ChartNoAxesCombined,
  History,
  LayoutDashboard,
  LogOut,
  Mic,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Interviews", icon: Mic, href: "/dashboard/interviews" },
  { label: "History", icon: History, href: "/dashboard/history" },
  { label: "Reports", icon: ChartNoAxesCombined, href: "/dashboard/reports" },
  { label: "Settings", icon: Settings, href: "/dashboard/settings" },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Logout failed.");
      }

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to log out."
      );
      setLoggingOut(false);
    }
  }

  const logoutButton = (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loggingOut}
      className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
    >
      <LogOut size={18} />
      {loggingOut ? "Signing out..." : "Sign out"}
    </button>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#0B1020] p-6 md:flex md:min-h-screen">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600">
            <AudioLines size={21} />
          </div>
          <span className="text-xl font-bold text-white">
            Intervue<span className="text-violet-400">AI</span>
          </span>
        </Link>

        <p className="mb-4 mt-12 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  active
                    ? "bg-violet-600/15 text-violet-300"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-white/10 pt-4">
          {logoutButton}
          {error && (
            <p className="mt-2 text-xs text-red-400">{error}</p>
          )}
        </div>

        <div className="mt-auto rounded-2xl border border-violet-400/20 bg-violet-500/10 p-4">
          <BrainCircuit className="text-violet-300" size={25} />
          <h3 className="mt-3 text-sm font-semibold text-white">
            AI Interview Coach
          </h3>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Practice regularly and improve your interview performance.
          </p>
        </div>
      </aside>

      <div className="border-b border-white/10 bg-[#0B1020] p-4 md:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <AudioLines className="text-violet-400" size={22} />
          <span className="font-bold text-white">
            Intervue<span className="text-violet-400">AI</span>
          </span>
        </Link>

        <nav className="mt-4 flex gap-2 overflow-x-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs ${
                  active
                    ? "bg-violet-600/20 text-violet-300"
                    : "text-slate-400 hover:bg-white/5"
                }`}
              >
                <Icon size={15} />
                {item.label}
              </Link>
            );
          })}

          {logoutButton}
        </nav>

        {error && (
          <p className="mt-2 text-xs text-red-400">{error}</p>
        )}
      </div>
    </>
  );
}