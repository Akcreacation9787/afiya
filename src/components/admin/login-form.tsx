"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      let data: { ok?: boolean; error?: string } | null = null;
      try {
        data = (await response.json()) as { ok?: boolean; error?: string };
      } catch {
        data = null;
      }

      if (!response.ok || !data?.ok) {
        setError(data?.error ?? "Could not sign in. Please try again.");
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="space-y-2">
        <Label htmlFor="admin-email" className="text-forest-950">
          Email address
        </Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id="admin-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            placeholder="admin@aafiyasnacks.in"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            disabled={loading}
            aria-invalid={Boolean(error)}
            className="h-12 rounded-xl bg-cream-50 pl-10 text-base sm:text-sm"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="admin-password" className="text-forest-950">
          Password
        </Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError(null);
            }}
            disabled={loading}
            aria-invalid={Boolean(error)}
            className="h-12 rounded-xl bg-cream-50 pr-12 pl-10 text-base sm:text-sm"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition hover:bg-cream-200 hover:text-forest-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-spice-500/25 bg-spice-50 px-3.5 py-3 text-xs leading-relaxed font-semibold text-spice-700 sm:text-[13px]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      <Button type="submit" size="lg" disabled={loading} className="h-12 w-full rounded-xl text-base font-extrabold">
        {loading ? (
          <>
            <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Signing in...
          </>
        ) : (
          <>
            <LockKeyhole className="size-4" aria-hidden="true" /> Sign in to dashboard
          </>
        )}
      </Button>

      <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
        Your session is protected with an HttpOnly cookie and expires after 8 hours.
      </p>
    </form>
  );
}
