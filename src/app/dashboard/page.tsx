"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSaaS, Patient, CarePlan, AuditLog } from "@/context/saas-context";
import { 
  Shield, Activity, Users, FileSignature, CheckCircle, Lock, 
  Unlock, Send, Play, LogOut, Terminal, Check, AlertTriangle, 
  HelpCircle, ChevronRight, X, User, Edit2, Download, RefreshCw, BarChart2
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const {
    isAuthenticated,
    currentTenant,
    currentUser,
    userEmail,
    payers,
    complianceRules,
    patients,
    carePlans,
    auditLogs,
    monthlyIntakeCount,
    callStreamTranscript,
    isStreamingCall,
    activeSimulationMessage,
    logout,
    setSubscriptionTier,
    simulateInboundCall,
    updateCarePlanHours,
    sendFaxToPhysician,
    receivePhysicianSignature,
    exportBillingRecord,
    logPHIAccess,
    clearAuditLogs
  } = useSaaS();

  // Redirect to login if user logs out or switches to unauthenticated state
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  // Selected patient details modal for PHI logging view
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editHoursValue, setEditHoursValue] = useState<number>(0);
  const [showBillingExportStatus, setShowBillingExportStatus] = useState<{ id: string; success: boolean; msg: string } | null>(null);

  // Quick helper: Get payer name
  const getPayerName = (payerId: string) => {
    return payers.find(p => p.id === payerId)?.name || "Unknown Payer";
  };

  // Quick helper: Evaluate compliance rules for a care plan
  const getComplianceStatus = (plan: CarePlan, patient: Patient) => {
    const rules = complianceRules.filter(r => r.payer_id === patient.payer_id && r.is_active);
    const issues: string[] = [];

    rules.forEach(rule => {
      if (rule.rule_type === "MAX_HOURS" && rule.rule_value.max_hours) {
        if (plan.hours_per_week > rule.rule_value.max_hours) {
          issues.push(`Hours (${plan.hours_per_week}) exceed maximum limit of ${rule.rule_value.max_hours} for ${getPayerName(patient.payer_id)}.`);
        }
      }
      if (rule.rule_type === "REQUIRED_ICD10" && rule.rule_value.required_codes) {
        const hasMatchingCode = plan.icd10_codes.some(code => rule.rule_value.required_codes?.includes(code));
        if (!hasMatchingCode) {
          issues.push(`None of the patient's ICD-10 codes (${plan.icd10_codes.join(", ")}) are on the payer's approved checklist.`);
        }
      }
    });

    return {
      isCompliant: issues.length === 0,
      issues
    };
  };

  if (!isAuthenticated || !currentTenant || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-mono text-sm">
        Checking session tokens... Redirecting to secure auth gate...
      </div>
    );
  }

  // Handle viewing detailed info (logs access to PHI in audit logs!)
  const handleViewPatientDetails = (patientId: string) => {
    setSelectedPatientId(patientId);
    logPHIAccess(patientId, "VIEW_PHI");
  };

  const handleStartEditingHours = (plan: CarePlan) => {
    setEditingPlanId(plan.id);
    setEditHoursValue(plan.hours_per_week);
  };

  const handleSaveHours = (planId: string) => {
    updateCarePlanHours(planId, editHoursValue);
    setEditingPlanId(null);
  };

  const handleExportBilling = (patientId: string) => {
    const result = exportBillingRecord(patientId);
    if (result.success) {
      setShowBillingExportStatus({
        id: patientId,
        success: true,
        msg: "Successfully cleared compliance gates! Exported EDI 837 claim to billing engine."
      });
    } else {
      setShowBillingExportStatus({
        id: patientId,
        success: false,
        msg: result.error || "Billing compilation rejected."
      });
    }
    setTimeout(() => setShowBillingExportStatus(null), 5000);
  };

  // Inbound Call Simulator inputs
  const triggerMockCall = () => {
    const transcriptLines = [
      "Vapi Inbound Agent: Veriflo Intake bot online. Listening...",
      "Caller: Hello, this is Dr. Patel's coordinator. We have a new admission, John Doe.",
      "Caller: DOB is October 15, 1952. Payer is Michigan Medicaid.",
      "Caller: Doctor recommends 58 hours per week of skilled nurse care.",
      "Caller: Principal diagnosis is Lower Back Pain, ICD-10 code Z99.89.",
      "Vapi Inbound Agent: Intake transcribed. Syncing with Veriflo rule validation...",
      "Veriflo Parser: Warning - Z99.89 is not on the approved checklist. Max hours exceeded."
    ];
    simulateInboundCall(transcriptLines, {
      first_name: "John",
      last_name: "Doe",
      dob: "1952-10-15",
      hours: 58,
      codes: ["Z99.89"],
      payer_id: "payer-mi-medicaid"
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative">
      
      {/* Top Banner Warning Notifications */}
      {activeSimulationMessage && (
        <div className="bg-teal-600 text-white py-2.5 px-6 font-semibold text-center text-xs flex items-center justify-center gap-2 transition-all duration-300 animate-pulse sticky top-0 z-50 shadow-md">
          <Terminal className="w-4 h-4 shrink-0" />
          <span>{activeSimulationMessage}</span>
        </div>
      )}

      {/* Main Layout Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-teal-600/20">
            V
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-base font-bold text-slate-900">{currentTenant.company_name}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wide border ${
                currentTenant.subscription_tier === "enterprise"
                  ? "bg-purple-50 text-purple-700 border-purple-200"
                  : currentTenant.subscription_tier === "growth"
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}>
                {currentTenant.subscription_tier.replace("_", " ")}
              </span>
            </div>
            <p className="text-xs text-slate-500">Workspace Tenant ID: <span className="font-mono">{currentTenant.id}</span></p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="hidden md:flex items-center space-x-2 text-right">
            <div>
              <div className="text-xs font-bold text-slate-900">{currentUser.first_name} {currentUser.last_name}</div>
              <div className="text-[10px] text-slate-400 capitalize">Role: {currentUser.role}</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-semibold text-xs">
              {currentUser.first_name[0]}{currentUser.last_name[0]}
            </div>
          </div>
          <button 
            onClick={logout}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Dashboard Columns */}
      <div className="flex-grow flex flex-col xl:flex-row items-stretch">
        
        {/* Workspace Canvas (Kanban and Metrics) */}
        <main className="flex-grow p-6 space-y-6">
          
          {/* Operational Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase">Total Isolated Intakes</span>
                <h3 className="text-2xl font-bold mt-1 text-slate-900">{patients.length}</h3>
              </div>
              <div className="p-3 bg-slate-50 text-slate-700 rounded-lg">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase">Pending MD Signature</span>
                <h3 className="text-2xl font-bold mt-1 text-slate-900">
                  {patients.filter(p => p.status === "PENDING_MD_SIGNATURE").length}
                </h3>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                <FileSignature className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase">Compliant Active</span>
                <h3 className="text-2xl font-bold mt-1 text-slate-900">
                  {patients.filter(p => p.status === "COMPLIANT_ACTIVE").length}
                </h3>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>

            {/* Quota Counter (gated by pricing plan) */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase">Subscription Limits</span>
                {currentTenant.subscription_tier === "free_prototype" ? (
                  <div>
                    <h3 className="text-sm font-bold mt-1.5 text-slate-900">{monthlyIntakeCount} of 3 Intakes Used</h3>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1">
                      <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${(monthlyIntakeCount/3)*100}%` }}></div>
                    </div>
                  </div>
                ) : currentTenant.subscription_tier === "growth" ? (
                  <div>
                    <h3 className="text-sm font-bold mt-1.5 text-slate-900">{monthlyIntakeCount} of 100 Intakes</h3>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${(monthlyIntakeCount/100)*100}%` }}></div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-sm font-bold mt-1 text-slate-900">Unlimited Tier Enabled</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Enterprise SLA active</p>
                  </div>
                )}
              </div>
              <div className="p-3 bg-teal-50 text-teal-600 rounded-lg shrink-0">
                <BarChart2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* 3-Column Kanban Board Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* COLUMN 1: Intake Ingestion & Parser */}
            <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 flex flex-col space-y-4 min-h-[500px]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                  Intake Ingestion ({patients.filter(p => p.status === "INTAKE_PENDING").length})
                </span>
                <span className="text-xs text-slate-400 font-mono">RLS Filtered</span>
              </div>

              <div className="flex-grow space-y-3 overflow-y-auto">
                {patients.filter(p => p.status === "INTAKE_PENDING").map(p => {
                  const plan = carePlans.find(cp => cp.patient_id === p.id);
                  const compliance = plan ? getComplianceStatus(plan, p) : { isCompliant: true, issues: [] };
                  return (
                    <div 
                      key={p.id}
                      className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm relative group hover:border-slate-300 transition-all cursor-pointer"
                      onClick={() => handleViewPatientDetails(p.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm hover:underline">
                            {p.last_name}, {p.first_name}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">DOB: {p.date_of_birth}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-50 text-slate-600 rounded border">
                          {getPayerName(p.payer_id)}
                        </span>
                      </div>

                      {plan && (
                        <div className="mt-3 text-xs space-y-1 bg-slate-50 p-2.5 rounded border border-slate-100">
                          <div className="flex justify-between text-slate-600">
                            <span>Hours/Week:</span>
                            {editingPlanId === plan.id ? (
                              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <input 
                                  type="number" 
                                  className="w-12 px-1 border rounded"
                                  value={editHoursValue}
                                  onChange={(e) => setEditHoursValue(parseInt(e.target.value) || 0)}
                                />
                                <button onClick={() => handleSaveHours(plan.id)} className="p-0.5 bg-teal-600 text-white rounded">
                                  <Check className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <span className="font-semibold flex items-center gap-1">
                                {plan.hours_per_week}h
                                <Edit2 
                                  className="w-3 h-3 text-slate-400 hover:text-teal-600 cursor-pointer" 
                                  onClick={(e) => { e.stopPropagation(); handleStartEditingHours(plan); }}
                                />
                              </span>
                            )}
                          </div>
                          <div className="flex justify-between text-slate-600">
                            <span>ICD-10:</span>
                            <span className="font-mono font-semibold">{plan.icd10_codes.join(", ")}</span>
                          </div>
                        </div>
                      )}

                      {/* Compliance Warnings */}
                      {!compliance.isCompliant && (
                        <div className="mt-2.5 p-2 bg-red-50 border border-red-200 rounded text-[11px] text-red-700 flex items-start gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">Rule Exception Detected</span>
                            <p className="text-[10px] text-red-600 mt-0.5">{compliance.issues[0]}</p>
                          </div>
                        </div>
                      )}

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-end" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => sendFaxToPhysician(p.id)}
                          className="px-2.5 py-1 text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          Route CMS-485 Fax
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* COLUMN 2: Pending Physician Signature */}
            <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 flex flex-col space-y-4 min-h-[500px]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                  Pending MD Signature ({patients.filter(p => p.status === "PENDING_MD_SIGNATURE").length})
                </span>
                <span className="text-xs text-slate-400 font-mono">RLS Filtered</span>
              </div>

              <div className="flex-grow space-y-3 overflow-y-auto">
                {patients.filter(p => p.status === "PENDING_MD_SIGNATURE").map(p => {
                  const plan = carePlans.find(cp => cp.patient_id === p.id);
                  const compliance = plan ? getComplianceStatus(plan, p) : { isCompliant: true, issues: [] };
                  return (
                    <div 
                      key={p.id}
                      className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm relative hover:border-slate-300 transition-all cursor-pointer"
                      onClick={() => handleViewPatientDetails(p.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm hover:underline">
                            {p.last_name}, {p.first_name}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">DOB: {p.date_of_birth}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-50 text-slate-600 rounded border">
                          {getPayerName(p.payer_id)}
                        </span>
                      </div>

                      {plan && (
                        <div className="mt-3 text-xs space-y-1 bg-slate-50 p-2 rounded border border-slate-100">
                          <div className="flex justify-between text-slate-600">
                            <span>Hours/Week:</span>
                            <span className="font-semibold">{plan.hours_per_week}h</span>
                          </div>
                          <div className="flex justify-between text-slate-600">
                            <span>ICD-10:</span>
                            <span className="font-mono font-semibold">{plan.icd10_codes.join(", ")}</span>
                          </div>
                          {plan.fax_sent_at && (
                            <div className="text-[10px] text-teal-600 font-medium mt-1.5 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              e-Fax sent to MD: {new Date(plan.fax_sent_at).toLocaleTimeString()}
                            </div>
                          )}
                        </div>
                      )}

                      {!compliance.isCompliant && (
                        <div className="mt-2.5 p-2 bg-red-50 border border-red-200 rounded text-[11px] text-red-700 flex items-start gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">Compliance Blocker</span>
                            <p className="text-[10px] text-red-600 mt-0.5">{compliance.issues[0]}</p>
                          </div>
                        </div>
                      )}

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-end" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => receivePhysicianSignature(p.id)}
                          className="px-2.5 py-1 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <FileSignature className="w-3 h-3" />
                          Simulate MD Signature
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* COLUMN 3: Compliant & Active */}
            <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 flex flex-col space-y-4 min-h-[500px]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  Compliant & Active ({patients.filter(p => p.status === "COMPLIANT_ACTIVE").length})
                </span>
                <span className="text-xs text-slate-400 font-mono">RLS Filtered</span>
              </div>

              <div className="flex-grow space-y-3 overflow-y-auto">
                {patients.filter(p => p.status === "COMPLIANT_ACTIVE").map(p => {
                  const plan = carePlans.find(cp => cp.patient_id === p.id);
                  const isExportStatus = showBillingExportStatus?.id === p.id;
                  
                  return (
                    <div 
                      key={p.id}
                      className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm relative hover:border-slate-300 transition-all cursor-pointer"
                      onClick={() => handleViewPatientDetails(p.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm hover:underline">
                            {p.last_name}, {p.first_name}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">DOB: {p.date_of_birth}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200/50">
                          {getPayerName(p.payer_id)}
                        </span>
                      </div>

                      {plan && (
                        <div className="mt-3 text-xs space-y-1 bg-slate-50 p-2 rounded border border-slate-100">
                          <div className="flex justify-between text-slate-600">
                            <span>Hours/Week:</span>
                            <span className="font-semibold">{plan.hours_per_week}h</span>
                          </div>
                          <div className="flex justify-between text-slate-600">
                            <span>ICD-10:</span>
                            <span className="font-mono font-semibold">{plan.icd10_codes.join(", ")}</span>
                          </div>
                          {plan.signature_received_at && (
                            <div className="text-[10px] text-emerald-600 font-semibold mt-1.5 flex items-center gap-1">
                              <Unlock className="w-3.5 h-3.5" />
                              MD Signed & Billing Unlocked
                            </div>
                          )}
                        </div>
                      )}

                      {/* Export Result Alerts */}
                      {isExportStatus && (
                        <div className={`mt-3 p-2 border rounded text-[11px] ${
                          showBillingExportStatus.success 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                            : "bg-red-50 border-red-200 text-red-800"
                        }`}>
                          {showBillingExportStatus.msg}
                        </div>
                      )}

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-end" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleExportBilling(p.id)}
                          className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <Download className="w-3 h-3" />
                          Export Billing Claim
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </main>

        {/* Collapsible SaaS Debug Console Sidebar */}
        <aside className="w-full xl:w-96 bg-slate-900 text-slate-100 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col shrink-0">
          {/* Console Header */}
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-teal-400" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                SaaS Simulation Console
              </span>
            </div>
            <span className="text-[10px] font-mono bg-teal-900/60 text-teal-300 px-2 py-0.5 rounded border border-teal-800/80">
              Prototype Mode
            </span>
          </div>

          {/* Console Controls */}
          <div className="p-4 border-b border-slate-800 space-y-4">
            {/* Simulation Block A: Switch Tier */}
            <div>
              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2">
                1. Switch SaaS Plan
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(["free_prototype", "growth", "enterprise"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setSubscriptionTier(t)}
                    className={`px-2 py-1.5 rounded text-[10px] font-semibold border capitalize transition-all ${
                      currentTenant.subscription_tier === t
                        ? "bg-teal-600 border-teal-500 text-white"
                        : "bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {t.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulation Block B: Auth & Intake injections */}
            <div>
              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2">
                2. Inject Actions
              </span>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    logout();
                  }}
                  className="w-full py-1.5 px-3 bg-red-950/40 hover:bg-red-900/40 border border-red-900/60 rounded text-[11px] text-red-300 flex items-center justify-between font-mono"
                >
                  <span>View as Unauthenticated User</span>
                  <ChevronRight className="w-3.5 h-3.5 text-red-400" />
                </button>

                <button
                  onClick={triggerMockCall}
                  disabled={isStreamingCall}
                  className="w-full py-2 px-3 bg-teal-950/60 hover:bg-teal-950 border border-teal-900/60 rounded text-[11px] text-teal-300 flex items-center justify-between font-mono disabled:opacity-50"
                >
                  <span className="flex items-center gap-1.5">
                    <Play className="w-3 h-3 text-teal-400" />
                    Simulate Inbound Voice Intake
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-teal-400" />
                </button>
              </div>
            </div>

            {/* Streaming status widget */}
            {isStreamingCall && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded font-mono text-[10px] space-y-1.5">
                <div className="flex justify-between text-teal-400">
                  <span>VAPI WEBHOOK TRANSCRIPTION INGESTION</span>
                  <span className="animate-blink-slow font-bold">STREAMING</span>
                </div>
                <div className="text-slate-300 max-h-[80px] overflow-y-auto whitespace-pre-line leading-relaxed">
                  {callStreamTranscript}
                </div>
              </div>
            )}
          </div>

          {/* Simulation Block C: Real-Time RLS Audit Logs View */}
          <div className="flex-grow flex flex-col min-h-[200px]">
            <div className="px-4 py-3 bg-slate-950/40 border-b border-slate-800 flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                3. Real-Time HIPAA Audit Logs (RLS Isolated)
              </span>
              <button 
                onClick={clearAuditLogs}
                className="text-[9px] font-mono text-slate-500 hover:text-slate-300"
              >
                Clear
              </button>
            </div>
            
            <div className="flex-grow p-4 overflow-y-auto font-mono text-[10px] space-y-3 max-h-[350px]">
              {auditLogs.length === 0 ? (
                <div className="text-slate-600 text-center py-6">No interactions logged yet.</div>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="border-b border-slate-800/80 pb-2.5 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className={`px-1.5 py-0.5 rounded font-bold text-[9px] uppercase ${
                        log.action === "EXPORT_BILLING"
                          ? "bg-blue-950/80 text-blue-300 border border-blue-900"
                          : log.action === "VIEW_PHI"
                          ? "bg-slate-800 text-slate-300 border border-slate-700"
                          : "bg-teal-950/80 text-teal-300 border border-teal-900"
                      }`}>
                        {log.action}
                      </span>
                      <span className="text-slate-500 text-[9px]">
                        {new Date(log.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-slate-300">
                      Access to PHI: <span className="text-teal-300 font-bold">{log.patient_name}</span>
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-500">
                      <span>IP: {log.ip_address}</span>
                      <span>User ID: {log.user_id?.substring(0, 8)}...</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

      </div>

      {/* Patient Detail Modal (For PHI viewing logs check) */}
      {selectedPatientId && (() => {
        const patient = patients.find(p => p.id === selectedPatientId);
        const plan = carePlans.find(cp => cp.patient_id === selectedPatientId);
        if (!patient) return null;
        
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-teal-600 uppercase tracking-widest flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" />
                  e-PHI Records | HIPAA Isolated
                </span>
                <button 
                  onClick={() => setSelectedPatientId(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-950">
                      {patient.first_name} {patient.last_name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">Patient Database Key: <span className="font-mono">{patient.id}</span></p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 rounded border text-slate-700 uppercase tracking-wide">
                    {getPayerName(patient.payer_id)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-100 py-4 text-sm">
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold uppercase">Date of Birth</span>
                    <span className="font-semibold text-slate-800">{patient.date_of_birth}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold uppercase">Status</span>
                    <span className="font-semibold text-slate-800">{patient.status.replace("_", " ")}</span>
                  </div>
                </div>

                {plan && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Plan of Care Specifications</h4>
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Authorized Hours/Week:</span>
                        <span className="font-bold text-slate-900">{plan.hours_per_week} Hours</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">ICD-10 Diagnoses Codes:</span>
                        <span className="font-mono font-bold text-slate-900">{plan.icd10_codes.join(", ")}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">CMS-485 Status:</span>
                        <span className="font-semibold text-slate-900">
                          {plan.signature_received_at ? "Signed & Documented" : "Unsigned / Pending fax response"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-3.5 bg-emerald-50 border border-emerald-200/50 rounded-lg flex items-start gap-2.5 text-xs text-emerald-800 leading-relaxed">
                  <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">HIPAA Logging Event Registered</span>
                    <p className="text-[11px] text-emerald-700/90 mt-0.5">
                      Your profile credentials ({userEmail}) accessed this PHI record. View action appended to audit logs.
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
                <button
                  onClick={() => setSelectedPatientId(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold"
                >
                  Close Record
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
