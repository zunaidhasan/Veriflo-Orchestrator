"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSaaS } from "@/context/saas-context";
import { Shield, CheckCircle, ArrowRight, Loader2 } from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useSaaS();

  // Pre-fill email if passed from Hero
  const defaultEmail = searchParams.get("email") || "";

  const [companyName, setCompanyName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate database pipeline insert into tenants and user profile
    setTimeout(async () => {
      await register(companyName, firstName, lastName, email);
      setIsLoading(false);
      router.push("/dashboard");
    }, 1200);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
          Agency/Company Name
        </label>
        <input
          type="text"
          required
          placeholder="e.g. Apex Home Health Care"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className="mt-1.5 block w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
            First Name
          </label>
          <input
            type="text"
            required
            placeholder="John"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="mt-1.5 block w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
            Last Name
          </label>
          <input
            type="text"
            required
            placeholder="Doe"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="mt-1.5 block w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors"
          />
        </div>
      </div>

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
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
          Password
        </label>
        <input
          type="password"
          required
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1.5 block w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors"
        />
      </div>

      <div className="flex items-center">
        <input
          id="terms"
          type="checkbox"
          required
          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded"
        />
        <label htmlFor="terms" className="ml-2 block text-xs text-slate-500">
          I agree to the BAA terms for storing electronic Protected Health Information (ePHI).
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg text-sm transition-colors flex items-center justify-center gap-2 hover:shadow-lg active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Provisioning Sandbox Tenant...
          </>
        ) : (
          <>
            Deploy Free Prototype Dashboard
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-stretch font-sans">
      {/* Left Column: Form */}
      <div className="flex-grow flex items-center justify-center px-6 py-12 lg:max-w-2xl bg-white border-r border-slate-200">
        <div className="w-full max-w-md space-y-8">
          <div>
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold">
                V
              </div>
              <span className="text-lg font-bold text-slate-900">
                Veriflo<span className="text-teal-600 font-semibold">Orchestrator</span>
              </span>
            </div>
            <h2 className="mt-8 text-3xl font-extrabold tracking-tight text-slate-900">
              Create your tenant workspace
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter your credentials to provision a software-isolated sandbox.
            </p>
          </div>

          <Suspense fallback={
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading form...
            </div>
          }>
            <RegisterForm />
          </Suspense>

          <p className="text-center text-xs text-slate-500">
            Already registered?{" "}
            <Link href="/login" className="text-teal-600 font-bold hover:underline">
              Sign in to your agency
            </Link>
          </p>
        </div>
      </div>

      {/* Right Column: Dark panel summarizing metrics */}
      <div className="hidden lg:flex lg:flex-col justify-between p-12 bg-slate-950 text-white w-[40%] max-w-xl">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-teal-950 text-teal-300 rounded-full border border-teal-800/40">
            <Shield className="w-3.5 h-3.5 text-teal-400" />
            PostgreSQL Multi-Tenant RLS Enabled
          </div>
          
          <h3 className="text-3xl font-extrabold tracking-tight">
            Ironclad isolation. Guaranteed compliance.
          </h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            We lock compliance down at the database layer. No user can ever view, update, or even know of a patient record belonging to another agency.
          </p>
        </div>

        <div className="space-y-6 border-t border-slate-900 pt-8">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Veriflo ROI Metrics
          </h4>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-white">Zero Billing Leaks</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Compliance anomalies block billing file exports automatically before submission.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-white">100% Automated Signature Capture</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Autonomous e-fax and voice validation tracking loop targets physicians directly.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500">
          © 2026 Veriflo Technologies. SOC2 Type II Certified.
        </div>
      </div>
    </div>
  );
}

