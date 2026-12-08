import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const user = await login(username, password);

      if (user.role === "admin") {
        await navigate({ to: "/" });
      } else if (user.role === "driver") {
        await navigate({ to: "/driver" });
      } else {
        setError("Your account does not have a supported role.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to log in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_#e0f2fe_0%,_#f4f7fb_55%,_#e6eef8_100%)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-7 flex justify-center">
          <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-3.5 shadow-md">
            <img
              src="/vaishnavi-logo.png"
              alt="Vaishnavi Travels"
              className="h-20 w-auto object-contain"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-[0_20px_50px_rgba(8,30,59,0.1)] sm:p-9">
          <div className="mb-7">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">
              Welcome Back
            </p>
            <h1 className="text-3xl font-bold text-foreground">
              Sign in to your account
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your account details to continue to your workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="username">
                Username
              </label>
              <div className="flex items-center rounded-lg border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
                <UserRound size={18} className="text-muted-foreground" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              <div className="flex items-center rounded-lg border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
                <LockKeyhole size={18} className="text-muted-foreground" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Secure Duty Management · Vaishnavi Travels
          </p>
        </div>
      </div>
    </main>
  );
}
