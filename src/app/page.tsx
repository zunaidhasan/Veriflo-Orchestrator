"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSaaS } from "@/context/saas-context";
import { 
  PhoneCall, Shield, Activity, FileText, Check, AlertTriangle, 
  ArrowRight, Lock, Database, FileSignature, CheckCircle, Flame, 
  Sparkles, Play, Volume2
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const { simulateInboundCall } = useSaaS();
  
  // Local state for Hero Interactive Intake Simulator
  const [heroTranscript, setHeroTranscript] = useState<string[]>([]);
  const [isHeroStreaming, setIsHeroStreaming] = useState(false);
  const [showHeroWarning, setShowHeroWarning] = useState(false);
  const [emailInput, setEmailInput] = useState("");

  const mockHeroTranscript = [
    "Operator: Apex Care intake department, how can I help you?",
    "Caller: Hi, I need to set up care for my father, John Doe.",
    "Operator: I can help with that. What is his insurance/payer?",
    "Caller: He has Michigan Medicaid.",
    "Operator: Okay, and how many hours of weekly care are prescribed?",
    "Caller: The doctor requested 58 hours per week...",
    "System: Checking Michigan Medicaid rules...",
    "System: WARNING - Rule Exception Detected!"
  ];

  // Auto-run transcript stream on load
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    
    setIsHeroStreaming(true);
    setShowHeroWarning(false);
    setHeroTranscript([]);
    
    let lineIdx = 0;
    intervalId = setInterval(() => {
      if (lineIdx < mockHeroTranscript.length) {
        const nextLine = mockHeroTranscript[lineIdx];
        if (nextLine) {
          setHeroTranscript((prev) => [...prev, nextLine]);
          if (nextLine.includes("WARNING")) {
            setShowHeroWarning(true);
          }
        }
        lineIdx++;
      } else {
        clearInterval(intervalId);
        setIsHeroStreaming(false);
      }
    }, 1500);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const runHeroSimulation = () => {
    setIsHeroStreaming(true);
    setShowHeroWarning(false);
    setHeroTranscript([]);
    
    let lineIdx = 0;
    const interval = setInterval(() => {
      if (lineIdx < mockHeroTranscript.length) {
        const nextLine = mockHeroTranscript[lineIdx];
        if (nextLine) {
          setHeroTranscript((prev) => [...prev, nextLine]);
          if (nextLine.includes("WARNING")) {
            setShowHeroWarning(true);
          }
        }
        lineIdx++;
      } else {
        clearInterval(interval);
        setIsHeroStreaming(false);
      }
    }, 1500);
  };


  const handleLaunchPrototype = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/register?email=${encodeURIComponent(emailInput)}`);
  };

  return (
    <div className="relative min-h-screen bg-white text-slate-900 flex flex-col font-sans">
      
      {/* Global Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-teal-600/20">
              V
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Veriflo<span className="text-teal-600 font-semibold">Orchestrator</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-teal-600 transition-colors">Features</a>
            <a href="#friction" className="hover:text-teal-600 transition-colors">Manual vs Auto</a>
            <a href="#showcase" className="hover:text-teal-600 transition-colors">Control Center</a>
            <span className="text-slate-300">|</span>
            <span className="text-xs px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200/60 font-semibold tracking-wide flex items-center gap-1.5 animate-blink-slow">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              LIVE PROTOCOLS: MICHIGAN MEDICAID
            </span>
          </nav>

          <div className="flex items-center space-x-4">
            <Link 
              href="/login" 
              className="text-sm font-semibold text-slate-700 hover:text-teal-600 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/register" 
              className="px-4 py-2 text-sm font-semibold bg-teal-600 text-white rounded-lg hover:bg-teal-700 hover:shadow-lg hover:shadow-teal-600/20 active:scale-[0.98] transition-all"
            >
              Launch Prototype
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section (Split 60/40 Layout) */}
      <section className="relative overflow-hidden pt-12 pb-20 md:py-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column (Copy & CTA) */}
          <div className="lg:col-span-7 flex flex-col space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-teal-50 text-teal-800 rounded-full border border-teal-200/50">
                <Shield className="w-3.5 h-3.5 text-teal-600" />
                LIVE PROTOCOLS: MICHIGAN MEDICAID
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              The AI operating system for <span className="text-teal-600">home-care agencies</span>.
            </h1>
            
            <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
              Veriflo automates the intake pipeline while hard-locking compliance at the edge. Stop chasing signatures, eliminate administrative leaks, and secure clear billing before care begins.
            </p>

            <form onSubmit={handleLaunchPrototype} className="flex flex-col sm:flex-row gap-3 max-w-lg">
              <input 
                type="email" 
                required
                placeholder="Enter work email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="flex-grow px-4 py-3 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-500 transition-all text-sm"
              />
              <button 
                type="submit"
                className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg text-sm flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-teal-600/25 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                Launch Free Prototype
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="text-xs text-slate-500">
              No credit card required. Instant multi-tenant deployment.
            </div>
          </div>

          {/* Right Column (Interactive Visual Component) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="bg-slate-900 text-slate-100 rounded-xl shadow-2xl border border-slate-800 overflow-hidden">
              {/* Card Header */}
              <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
                  <div className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></div>
                  <div className="w-2.5 h-2.5 bg-green-500 rounded-full"></div>
                  <span className="text-xs font-mono text-slate-400 ml-2">Live Intake Simulator</span>
                </div>
                <button 
                  onClick={runHeroSimulation}
                  disabled={isHeroStreaming}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-teal-900/60 hover:bg-teal-900 text-teal-300 rounded border border-teal-800/80 transition-colors flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3" />
                  {isHeroStreaming ? "Streaming..." : "Re-simulate"}
                </button>
              </div>

              {/* Card Body - Live Transcript Stream */}
              <div className="p-5 min-h-[200px] flex flex-col justify-between font-mono text-xs space-y-4">
                <div className="space-y-2 max-h-[160px] overflow-y-auto">
                  {heroTranscript.map((line, idx) => {
                    const isSystem = line && typeof line === "string" && line.startsWith("System:");
                    const isWarning = line && typeof line === "string" && line.includes("WARNING");
                    return (
                      <div 
                        key={idx} 
                        className={`leading-relaxed transition-opacity duration-300 ${
                          isWarning ? "text-amber-400 font-bold" : isSystem ? "text-teal-400" : "text-slate-300"
                        }`}
                      >
                        {line}
                      </div>
                    );
                  })}
                  {isHeroStreaming && (
                    <div className="inline-block w-1.5 h-3 bg-teal-500 animate-pulse"></div>
                  )}
                </div>

                {/* Validation Indicator Alert */}
                {showHeroWarning ? (
                  <div className="mt-4 p-3.5 bg-amber-950/60 border border-amber-500/30 rounded-lg flex items-start gap-2.5 animate-pulse-ring">
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-amber-300 font-bold">Payer Rule Exception</div>
                      <div className="text-[11px] text-amber-400/90 mt-0.5">
                        [!!] Max 56 Hours Allowed. Requested 58 Hours.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 p-3.5 bg-slate-950/60 border border-slate-800 rounded-lg flex items-center justify-center text-slate-500">
                    {!isHeroStreaming ? "Click Re-simulate to start intake extraction" : "AI Ingesting voice stream..."}
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* The Direct Friction Section (Split Content Box) */}
      <section id="friction" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Your office spends too much of the day chasing paperwork.
            </h2>
            <p className="text-slate-500 mt-3">
              Traditional home care operations are leaking revenue at every pipeline stage. Veriflo secures it.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Left Column: Manual Leak */}
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col space-y-6">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-red-50 text-red-600 rounded-lg">
                  <Flame className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Manual Intakes</h3>
              </div>
              <ul className="space-y-4">
                {[
                  "Chasing physician signatures via legacy manual faxing.",
                  "Over-scheduling hours that violate state Medicaid limits.",
                  "Unverified billing files leading to audit clawbacks."
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-red-500 font-bold shrink-0 mt-0.5">✕</span>
                    <span className="text-sm text-slate-600">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Column: Veriflo Flow */}
            <div className="bg-teal-900/5 p-8 rounded-xl border border-teal-900/10 shadow-sm flex flex-col space-y-6">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-teal-500 text-teal-800 rounded-lg">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-teal-950">Veriflo Automated</h3>
              </div>
              <ul className="space-y-4">
                {[
                  "Autonomous e-fax routing with closed-loop voice validation triggers.",
                  "Edge validation engine blocks over-scheduling instantly at intake.",
                  "Programmatic database billing locks freeze unverified billing files automatically."
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-800 font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid (4-Card Asymmetric Layout) */}
      <section id="features" className="py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-xs font-bold text-teal-600 uppercase tracking-widest">Built for HIPAA Compliance</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-2">
              Next-Generation Edge Control
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
            {/* Card 1 */}
            <div className="lg:col-span-7 bg-white p-8 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Omni-Channel Intake Ingestion</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Ingests live telephone conversations or web chat interactions. Structures raw transcripts into strictly validated JSON files using Zod data structures in under 3 seconds.
                </p>
              </div>
              <div className="text-xs font-semibold text-teal-600 flex items-center gap-1">
                Voice & Chat Extraction <ArrowRight className="w-3 h-3" />
              </div>
            </div>

            {/* Card 2 */}
            <div className="lg:col-span-5 bg-white p-8 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center">
                  <FileSignature className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Closed-Loop Signature Tracking</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Generates official Plan of Care documents (CMS-485 format) and transmits them via automated e-fax pipelines. Executes fallback voice agent tracking if faxes sit un-signed for 48 hours.
                </p>
              </div>
              <div className="text-xs font-semibold text-teal-600 flex items-center gap-1">
                Done-With-You Signature Capture <ArrowRight className="w-3 h-3" />
              </div>
            </div>

            {/* Card 3 */}
            <div className="lg:col-span-5 bg-white p-8 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Enterprise Row-Level Isolation</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Built on software-isolated Postgres schemas. Every single interaction with Protected Health Information (PHI) is automatically written to secure audit tables for state inspectors.
                </p>
              </div>
              <div className="text-xs font-semibold text-teal-600 flex items-center gap-1">
                Multi-Tenant HIPAA Logging <ArrowRight className="w-3 h-3" />
              </div>
            </div>

            {/* Card 4 */}
            <div className="lg:col-span-7 bg-white p-8 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Tier-Restricted Billing Holds</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Freezes compliance anomalies at the database layer. Rejects outbound billing file exports at the API layer until all required signatures match rule fields.
                </p>
              </div>
              <div className="text-xs font-semibold text-teal-600 flex items-center gap-1">
                Programmatic Revenue Lock <ArrowRight className="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full Dashboard Preview Showcase */}
      <section id="showcase" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-widest">Interactive Dashboard Preview</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-white mt-2">
              Structural Control at Intake Ingestion.
            </h2>
            <p className="text-slate-400 mt-3 text-sm">
              Experience the core operational cockpit. Fully responsive, real-time feedback loops control care validations.
            </p>
          </div>

          <div className="bg-slate-950 rounded-xl border border-slate-800 p-8 shadow-2xl flex flex-col items-center justify-center max-w-4xl mx-auto text-center space-y-6">
            <div className="p-4 bg-teal-500/10 border border-teal-500/20 rounded-lg max-w-md">
              <Activity className="w-10 h-10 text-teal-400 mx-auto mb-3 animate-pulse-ring rounded-full" />
              <h4 className="text-sm font-bold text-teal-300">Ready to Explore the Platform?</h4>
              <p className="text-xs text-slate-400 mt-1">
                Launch the prototype to play with the 3-column Kanban board, toggle billing tiers, review real-time audit logs, and simulate phone/fax pipelines.
              </p>
            </div>
            <Link 
              href="/register"
              className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg text-sm flex items-center gap-2 hover:shadow-lg hover:shadow-teal-600/25 transition-all"
            >
              Deploy Your Verified Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pre-footer Bridge & Footer */}
      <footer className="mt-auto bg-slate-50 border-t border-slate-200">
        {/* Pre-footer Callout Box */}
        <div className="max-w-5xl mx-auto px-6 pt-16 pb-12 text-center">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Stop juggling channels. Start one intake story.
          </h3>
          <div className="mt-6">
            <Link 
              href="/register"
              className="px-8 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg text-sm inline-flex items-center gap-2 hover:shadow-lg transition-all"
            >
              Deploy Your Verified Dashboard
            </Link>
          </div>
        </div>

        {/* Links Directory */}
        <div className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200/60 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div>
            <h5 className="font-bold text-slate-900 mb-4">Product</h5>
            <ul className="space-y-2.5 text-slate-500">
              <li><Link href="/register" className="hover:text-teal-600">Free Prototype</Link></li>
              <li><a href="#features" className="hover:text-teal-600">Omni-Channel Intake</a></li>
              <li><a href="#friction" className="hover:text-teal-600">SaaS Rule Engine</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-slate-900 mb-4">Compliance Profiles</h5>
            <ul className="space-y-2.5 text-slate-500">
              <li><span className="text-xs px-2 py-0.5 bg-emerald-100/80 text-emerald-800 rounded font-semibold border border-emerald-200/50">Michigan Medicaid</span></li>
              <li className="mt-2 text-xs text-slate-400">HIPAA Protected</li>
              <li className="text-xs text-slate-400">Postgres RLS Enabled</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-slate-900 mb-4">Resources</h5>
            <ul className="space-y-2.5 text-slate-500">
              <li><span className="hover:text-teal-600 cursor-pointer">Documentation</span></li>
              <li><span className="hover:text-teal-600 cursor-pointer">API Integration Guides</span></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-slate-900 mb-4">Company Legal</h5>
            <ul className="space-y-2.5 text-slate-500">
              <li><span className="hover:text-teal-600 cursor-pointer">Privacy Policy</span></li>
              <li><span className="hover:text-teal-600 cursor-pointer">Terms of Service</span></li>
              <li><span className="hover:text-teal-600 cursor-pointer">Business Associate Agreement (BAA)</span></li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="bg-slate-100 py-6 border-t border-slate-200 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span>© 2026 Veriflo Technologies. All Rights Reserved. HIPAA Compliant.</span>
            <div className="flex items-center space-x-3 text-slate-400">
              <span>SOC2 Certified</span>
              <span>•</span>
              <span>Encrypted at Rest</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
