"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Zap, ShieldCheck, Lock, Mail, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminLoginAction } from "@/actions/admin-actions";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    try {
      const res = await adminLoginAction({ email, password });
      if (res.success) {
        toast.success("Welcome back, Commander.");
        router.push(next);
      } else {
        toast.error(res.message || "Invalid credentials.");
      }
    } catch {
      toast.error("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 shadow-2xl backdrop-blur-xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-xs font-black uppercase tracking-widest text-zinc-500 ml-1">Admin Identity</Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              type="email"
              placeholder="admin@influencehub.com"
              className="h-14 rounded-2xl border-white/5 bg-white/5 pl-12 text-white placeholder:text-zinc-600 focus:bg-white/10 focus:ring-primary/20"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-black uppercase tracking-widest text-zinc-500 ml-1">Secure Key</Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              type="password"
              placeholder="••••••••"
              className="h-14 rounded-2xl border-white/5 bg-white/5 pl-12 text-white placeholder:text-zinc-600 focus:bg-white/10 focus:ring-primary/20"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          className="h-14 w-full gradient-brand rounded-2xl font-black uppercase tracking-widest text-white shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
          disabled={loading}
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Access Terminal"}
        </Button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden">
        <div className="h-[800px] w-[800px] rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-2xl shadow-primary/40">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">Control Center</h1>
          <p className="mt-2 text-zinc-500 font-medium">Authentication required to access system tools</p>
        </div>

        <Suspense fallback={<div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 h-64 animate-pulse" />}>
          <LoginForm />
        </Suspense>

        <div className="mt-8 flex items-center justify-center gap-2 text-zinc-600">
          <Zap className="h-3 w-3" />
          <span className="text-[10px] font-bold uppercase tracking-widest">InfluenceHub Security Protocol v2.4</span>
        </div>
      </div>
    </div>
  );
}
