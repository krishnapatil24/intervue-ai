"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AudioLines, ArrowRight, Sparkles } from "lucide-react";

type AuthFormProps = {
  mode: "login" | "register";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        isRegister ? "/api/auth/register" : "/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            isRegister
              ? { name, email, password }
              : { email, password }
          ),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Authentication failed.");
      }

      router.replace("/dashboard");
      router.refresh();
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
    <main className="flex min-h-screen items-center justify-center bg-[#080B16] px-5 py-10 text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-9 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
            <AudioLines size={23} />
          </div>

          <span className="text-2xl font-bold">
            Intervue<span className="text-violet-400">AI</span>
          </span>
        </Link>

        <section className="rounded-2xl border border-white/10 bg-[#111729] p-7 shadow-2xl sm:p-9">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
            <Sparkles size={24} />
          </div>

          <p className="text-sm font-medium uppercase tracking-widest text-violet-300">
            {isRegister ? "GET STARTED" : "WELCOME BACK"}
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            {isRegister ? "Create your account" : "Sign in to Intervue AI"}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            {isRegister
              ? "Create an account and start improving your interview performance."
              : "Continue your interview preparation and track your progress."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {isRegister && (
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Full name
                </label>

                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-violet-500 disabled:opacity-60"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-violet-500 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={
                  isRegister ? "At least 8 characters" : "Your password"
                }
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
                minLength={isRegister ? 8 : 1}
                maxLength={128}
                required
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-violet-500 disabled:opacity-60"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-7 border-t border-white/10 pt-6 text-center text-sm text-slate-400">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-violet-300 hover:text-violet-200"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                Don't have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-violet-300 hover:text-violet-200"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-600">
          AI-powered interview practice by Intervue AI
        </p>
      </div>
    </main>
  );
}