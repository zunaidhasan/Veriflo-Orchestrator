"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSaaS } from "@/context/saas-context";
import { Shield, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useSaaS();

  const [email, setEmail] = useState("sarah@apexcare.org");
  const [password, setPassword] = useState("password");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(async () => {
      await login(email);
      setIsLoading(false);
      router.push("/dashboard");
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-12 font-sans">
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xl w-full max-w-md space-y-8">
        <div>
          <div className="flex items-center justify-center space-x-2.5">
            <div className="h-8 w-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold">
              V
            </div>
            <span className="text-lg font-bold text-slate-900">
              Veriflo<span className="text-teal-600 font-semibold">Orchestrator</span>
            </span>
          </div>
          <h2 className="mt-8 text-center text-2xl font-extrabold tracking-tight text-slate-900">
            Sign in to your agency workspace
          </h2>
          <p className="mt-2 text-center text-xs text-slate-500">
            Secure multi-tenant login gate backed by PostgreSQL RLS.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
              Work Email
            </label>
            <input
              type="email"
              required
              placeholder="you@agency.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 block w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors"
            />
          </div>

          <div>
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                Password
              </label>
              <span className="text-xs text-teal-600 font-bold hover:underline cursor-pointer">
                Forgot password?
              </span>
            </div>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 block w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg text-sm transition-colors flex items-center justify-center gap-2 hover:shadow-lg active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Authenticating session...
              </>
            ) : (
              <>
                Sign In to Workspace
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="p-3 bg-teal-50 border border-teal-200/50 rounded-lg text-xs text-teal-800 leading-relaxed">
          <span className="font-bold">Prototype Tip:</span> You can sign in using any email to test the database initialization pipeline. The default developer tenant credentials are pre-filled.
        </div>

        <p className="text-center text-xs text-slate-500">
          New to Veriflo?{" "}
          <Link href="/register" className="text-teal-600 font-bold hover:underline">
            Create a tenant agency
          </Link>
        </p>
      </div>
    </div>
  );
}
