"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, KeyRound, Mail, User } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, DataBadge, Input, Label } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";

export default function SignUpPage() {
  const router = useRouter();
  const { signUp, isDemoMode } = useApp();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || password.length < 6) {
      toast.error("Enter your name, email, and a password of at least 6 characters.");
      return;
    }
    setLoading(true);
    const res = await signUp(fullName, email, password);
    setLoading(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(
      isDemoMode
        ? "Demo profile created locally!"
        : "Account created! Check your email if verification is enabled."
    );
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg)] relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.16),transparent_60%)]" />
      <Card className="w-full max-w-md p-7 relative z-10 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <Logo />
          {isDemoMode && <DataBadge source="demo" />}
        </div>

        <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Start planning smarter trips and splitting expenses cleanly with friends.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full Name</Label>
            <div className="relative">
              <User className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                id="name"
                placeholder="Arjun Deshmukh"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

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
            <Label htmlFor="password">Password (min 6 chars)</Label>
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
            {loading ? "Creating account..." : "Get Started"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="text-sky-500 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
