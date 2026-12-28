"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, KeyRound, Mail, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, DataBadge, Input, Label } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, signInWithGoogle, resetPassword, enterDemoMode, isDemoMode } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }
    setLoading(true);
    const res = await signIn(email, password);
    setLoading(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(isDemoMode ? "Signed in (Demo Mode)" : "Welcome back!");
    router.push("/dashboard");
  };

  const handleGoogle = async () => {
    const res = await signInWithGoogle();
    if (res.error) toast.info(res.error);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg)] relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.16),transparent_60%)]" />
      <Card className="w-full max-w-md p-7 relative z-10 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <Logo />
          {isDemoMode && <DataBadge source="demo" />}
        </div>

        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isDemoMode
            ? "Supabase Auth keys are not configured yet. Sign in opens a clearly labelled local Demo workspace."
            : "Sign in to manage your trips, budgets, and group expenses."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <button
                type="button"
                onClick={async () => {
                  if (!email) {
                    toast.error("Enter your email address above first.");
                    return;
                  }
                  const res = await resetPassword(email);
                  if (res.error) toast.info(res.error);
                  else toast.success("Password reset link sent to your email!");
                }}
                className="text-xs text-sky-500 hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <KeyRound className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span>or</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <div className="space-y-2.5">
          <Button variant="outline" className="w-full" onClick={handleGoogle}>
            Continue with Google
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              enterDemoMode();
              toast.success("Entered Demo Workspace");
              router.push("/dashboard");
            }}
          >
            <Sparkles className="h-4 w-4 text-sky-500" />
            Explore Demo Workspace Immediately
          </Button>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          New to TRIPMATE AI?{" "}
          <Link href="/sign-up" className="text-sky-500 font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
