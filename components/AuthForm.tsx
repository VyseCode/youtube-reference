"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthFormProps = { mode: "login" | "register" };

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload =
      mode === "register"
        ? {
            name: String(form.get("name") ?? ""),
            email: String(form.get("email") ?? ""),
            password: String(form.get("password") ?? ""),
          }
        : {
            email: String(form.get("email") ?? ""),
            password: String(form.get("password") ?? ""),
          };

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      router.push("/home");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <main className="flex min-h-screen flex-col bg-[#0f0f0f]">
      <header className="flex items-center gap-2 px-6 py-5">
        <Link href="/" className="flex items-center gap-2" aria-label="TubeRef home">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ff0033] text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5L8 5.5z" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight">TubeRef</span>
        </Link>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          <h1 className="mb-6 text-center text-3xl font-semibold">
            {isRegister ? "Create your account" : "Sign in to TubeRef"}
          </h1>

          <form
            onSubmit={submit}
            className="space-y-4 rounded-xl border border-[#303030] bg-[#212121] p-6"
          >
            {isRegister && (
              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-medium text-[#ddd]">
                  Display name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  minLength={2}
                  autoComplete="name"
                  className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none placeholder:text-[#777] focus:border-[#ff4d6d]"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-[#ddd]">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none placeholder:text-[#777] focus:border-[#ff4d6d]"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-[#ddd]">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={isRegister ? 8 : 1}
                autoComplete={isRegister ? "new-password" : "current-password"}
                className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none placeholder:text-[#777] focus:border-[#ff4d6d]"
              />
              {isRegister && (
                <p className="mt-1 text-xs text-[#aaa]">At least 8 characters</p>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md border border-[#ff0033]/40 bg-[#ff0033]/10 px-3 py-2 text-sm text-[#ff8095]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#ff0033] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff4d6d] disabled:opacity-60"
            >
              {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#aaa]">
            {isRegister ? "Already have an account? " : "New to TubeRef? "}
            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-semibold text-[#ff4d6d] hover:underline"
            >
              {isRegister ? "Sign in" : "Create one"}
            </Link>
          </p>

          {!isRegister && (
            <div className="mt-6 rounded-lg border border-[#303030] bg-[#181818] px-4 py-3 text-center text-xs text-[#aaa]">
              <p className="mb-1 font-semibold text-[#ddd]">Demo accounts</p>
              <p>alex@example.com · viewer@example.com · password123</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
