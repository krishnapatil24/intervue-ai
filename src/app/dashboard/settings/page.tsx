"use client";

import { useEffect, useState, type FormEvent } from "react";
import { UserRound, Save } from "lucide-react";

import DashboardSidebar from "../../../components/layout/dashboard-sidebar";

type User = {
  _id: string;
  name: string;
  email: string;
};

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load profile.");
        }

        setUser(result.data.user);
        setName(result.data.user.name);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Profile update failed.");
      }

      setUser(result.data.user);
      setName(result.data.user.name);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080B16] text-white md:flex">
      <DashboardSidebar />

      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        <header>
          <p className="text-sm text-slate-400">Workspace / Settings</p>
          <h1 className="mt-2 text-3xl font-bold">Account Settings</h1>
          <p className="mt-2 text-sm text-slate-400">
            View and manage your profile information.
          </p>
        </header>

        {loading ? (
          <p className="mt-8 text-slate-400">Loading profile...</p>
        ) : error && !user ? (
          <p className="mt-8 text-red-400">{error}</p>
        ) : user ? (
          <section className="mt-8 max-w-xl rounded-2xl border border-white/10 bg-[#111729] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                <UserRound size={24} />
              </div>

              <div>
                <h2 className="font-semibold">Personal Information</h2>
                <p className="text-xs text-slate-400">
                  Manage your account profile.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Full name
                </label>

                <input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Email address
                </label>

                <input
                  id="profile-email"
                  value={user.email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm text-slate-500 outline-none"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Email editing is not available yet.
                </p>
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}

              {message && (
                <p role="status" className="text-sm text-emerald-400">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={saving || name.trim().length < 2}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50"
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save profile"}
              </button>
            </form>
          </section>
        ) : null}
      </main>
    </div>
  );
}
