"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// Types matching database schema
export interface Tenant {
  id: string;
  company_name: string;
  stripe_customer_id: string | null;
  subscription_tier: "free_prototype" | "growth" | "enterprise";
  subscription_status: string;
  created_at: string;
}

export interface Profile {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  role: "owner" | "admin" | "coordinator";
  created_at: string;
}

export interface Payer {
  id: string;
  name: string;
  state_code: string;
}

export interface ComplianceRule {
  id: string;
  tenant_id: string;
  payer_id: string;
  rule_type: "MAX_HOURS" | "REQUIRED_ICD10" | "DOCUMENTATION_MATCH";
  rule_value: {
    max_hours?: number;
    required_codes?: string[];
    needs_documentation?: boolean;
  };
  is_active: boolean;
}

export interface Patient {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  payer_id: string;
  status: "INTAKE_PENDING" | "PENDING_MD_SIGNATURE" | "COMPLIANT_ACTIVE";
  created_at: string;
}

export interface CarePlan {
  id: string;
  tenant_id: string;
  patient_id: string;
  hours_per_week: number;
  icd10_codes: string[];
  fax_sent_at: string | null;
  signature_received_at: string | null;
  billing_locked: boolean;
}

export interface AuditLog {
  id: string;
  tenant_id: string;
  user_id: string | null;
  action: "VIEW_PHI" | "UPDATE_CARE_PLAN" | "EXPORT_BILLING" | "SIGNATURE_CAPTURED" | "FAX_SENT";
  patient_name: string;
  ip_address: string;
  created_at: string;
}

// Global lookup data (Payers)
const GLOBAL_PAYERS: Payer[] = [
  { id: "payer-mi-medicaid", name: "Michigan Medicaid", state_code: "MI" },
  { id: "payer-bcbs-mi", name: "BCBS Michigan", state_code: "MI" },
  { id: "payer-oh-medicaid", name: "Ohio Buckeye Health", state_code: "OH" },
];

// Context Type definition
interface SaaSContextType {
  // Auth & Session
  isAuthenticated: boolean;
  currentTenant: Tenant | null;
  currentUser: Profile | null;
  userEmail: string;
  
  // Data lists (Strictly Isolated by Tenant ID)
  payers: Payer[];
  complianceRules: ComplianceRule[];
  patients: Patient[];
  carePlans: CarePlan[];
  auditLogs: AuditLog[];
  
  // Simulation Controls & Stats
  monthlyIntakeCount: number;
  callStreamTranscript: string;
  isStreamingCall: boolean;
  activeSimulationMessage: string | null;
  
  // Actions
  register: (companyName: string, firstName: string, lastName: string, email: string) => Promise<boolean>;
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  setSubscriptionTier: (tier: "free_prototype" | "growth" | "enterprise") => void;
  simulateInboundCall: (transcriptLines: string[], newPatientData: {
    first_name: string;
    last_name: string;
    dob: string;
    hours: number;
    codes: string[];
    payer_id: string;
  }) => void;
  updateCarePlanHours: (planId: string, hours: number) => void;
  sendFaxToPhysician: (patientId: string) => void;
  receivePhysicianSignature: (patientId: string) => void;
  exportBillingRecord: (patientId: string) => { success: boolean; error?: string };
  logPHIAccess: (patientId: string, action: AuditLog["action"]) => void;
  clearAuditLogs: () => void;
}

const SaaSContext = createContext<SaaSContextType | undefined>(undefined);

export const SaaSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Mock authentication states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [currentTenant, setCurrentTenant] = useState<Tenant | null>({
    id: "tenant-dev-123",
    company_name: "Apex Healthcare MI",
    stripe_customer_id: "cus_mock_8899",
    subscription_tier: "free_prototype",
    subscription_status: "active",
    created_at: new Date().toISOString(),
  });
  const [currentUser, setCurrentUser] = useState<Profile | null>({
    id: "user-dev-999",
    tenant_id: "tenant-dev-123",
    first_name: "Sarah",
    last_name: "Jenkins",
    role: "owner",
    created_at: new Date().toISOString(),
  });
  const [userEmail, setUserEmail] = useState<string>("sarah@apexcare.org");

  // Simulation metrics
  const [monthlyIntakeCount, setMonthlyIntakeCount] = useState<number>(3);
  const [callStreamTranscript, setCallStreamTranscript] = useState<string>("");
  const [isStreamingCall, setIsStreamingCall] = useState<boolean>(false);
  const [activeSimulationMessage, setActiveSimulationMessage] = useState<string | null>(null);

  // Database lists
  const [complianceRules, setComplianceRules] = useState<ComplianceRule[]>([
    {
      id: "rule-1",
      tenant_id: "tenant-dev-123",
      payer_id: "payer-mi-medicaid",
      rule_type: "MAX_HOURS",
      rule_value: { max_hours: 56 },
      is_active: true,
    },
    {
      id: "rule-2",
      tenant_id: "tenant-dev-123",
      payer_id: "payer-mi-medicaid",
      rule_type: "REQUIRED_ICD10",
      rule_value: { required_codes: ["M54.5", "G89.29", "I10"] },
      is_active: true,
    }
  ]);

  const [patients, setPatients] = useState<Patient[]>([
    {
      id: "patient-1",
      tenant_id: "tenant-dev-123",
      first_name: "Robert",
      last_name: "Miller",
      date_of_birth: "1954-08-12",
      payer_id: "payer-mi-medicaid",
      status: "COMPLIANT_ACTIVE",
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "patient-2",
      tenant_id: "tenant-dev-123",
      first_name: "Alice",
      last_name: "Thompson",
      date_of_birth: "1961-11-23",
      payer_id: "payer-mi-medicaid",
      status: "PENDING_MD_SIGNATURE",
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "patient-3",
      tenant_id: "tenant-dev-123",
      first_name: "John",
      last_name: "Doe",
      date_of_birth: "1948-03-05",
      payer_id: "payer-mi-medicaid",
      status: "INTAKE_PENDING",
      created_at: new Date().toISOString(),
    }
  ]);

  const [carePlans, setCarePlans] = useState<CarePlan[]>([
    {
      id: "plan-1",
      tenant_id: "tenant-dev-123",
      patient_id: "patient-1",
      hours_per_week: 48,
      icd10_codes: ["M54.5", "I10"],
      fax_sent_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      signature_received_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      billing_locked: false,
    },
    {
      id: "plan-2",
      tenant_id: "tenant-dev-123",
      patient_id: "patient-2",
      hours_per_week: 52,
      icd10_codes: ["M54.5"],
      fax_sent_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      signature_received_at: null,
      billing_locked: true,
    },
    {
      id: "plan-3",
      tenant_id: "tenant-dev-123",
      patient_id: "patient-3",
      hours_per_week: 58, // Intentionally exceeds 56 rule limit
      icd10_codes: ["Z99.89"], // Does not match required ICD10 codes rule list
      fax_sent_at: null,
      signature_received_at: null,
      billing_locked: true,
    }
  ]);

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      id: "log-1",
      tenant_id: "tenant-dev-123",
      user_id: "user-dev-999",
      action: "VIEW_PHI",
      patient_name: "Robert Miller",
      ip_address: "192.168.1.45",
      created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: "log-2",
      tenant_id: "tenant-dev-123",
      user_id: "user-dev-999",
      action: "FAX_SENT",
      patient_name: "Alice Thompson",
      ip_address: "192.168.1.45",
      created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    }
  ]);

  // Utility to append logs
  const logAuditAction = (patientName: string, action: AuditLog["action"]) => {
    if (!currentTenant || !currentUser) return;
    const newLog: AuditLog = {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      tenant_id: currentTenant.id,
      user_id: currentUser.id,
      action,
      patient_name: patientName,
      ip_address: "192.168.1.45",
      created_at: new Date().toISOString(),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Onboarding Portal actions
  const register = async (companyName: string, firstName: string, lastName: string, email: string) => {
    // Generate new mock structures
    const newTenantId = `tenant-${Math.random().toString(36).substr(2, 9)}`;
    const newUserId = `user-${Math.random().toString(36).substr(2, 9)}`;

    const newTenant: Tenant = {
      id: newTenantId,
      company_name: companyName,
      stripe_customer_id: `cus_${Math.random().toString(36).substr(2, 9)}`,
      subscription_tier: "free_prototype",
      subscription_status: "active",
      created_at: new Date().toISOString(),
    };

    const newProfile: Profile = {
      id: newUserId,
      tenant_id: newTenantId,
      first_name: firstName,
      last_name: lastName,
      role: "owner",
      created_at: new Date().toISOString(),
    };

    // Replace context states (strict separation simulation)
    setCurrentTenant(newTenant);
    setCurrentUser(newProfile);
    setUserEmail(email);
    setIsAuthenticated(true);
    setMonthlyIntakeCount(1);

    // Seed empty/basic items for new tenant
    setComplianceRules([
      {
        id: `rule-${Math.random().toString(36).substr(2, 9)}`,
        tenant_id: newTenantId,
        payer_id: "payer-mi-medicaid",
        rule_type: "MAX_HOURS",
        rule_value: { max_hours: 56 },
        is_active: true,
      }
    ]);

    setPatients([
      {
        id: `pat-${Math.random().toString(36).substr(2, 9)}`,
        tenant_id: newTenantId,
        first_name: "Initial",
        last_name: "Patient",
        date_of_birth: "1950-01-01",
        payer_id: "payer-mi-medicaid",
        status: "INTAKE_PENDING",
        created_at: new Date().toISOString(),
      }
    ]);

    setCarePlans([
      {
        id: `plan-${Math.random().toString(36).substr(2, 9)}`,
        tenant_id: newTenantId,
        patient_id: "Initial Patient", // map later or just simulate
        hours_per_week: 40,
        icd10_codes: ["M54.5"],
        fax_sent_at: null,
        signature_received_at: null,
        billing_locked: true,
      }
    ]);

    setAuditLogs([
      {
        id: `log-${Math.random().toString(36).substr(2, 9)}`,
        tenant_id: newTenantId,
        user_id: newUserId,
        action: "VIEW_PHI",
        patient_name: "System Initializer",
        ip_address: "127.0.0.1",
        created_at: new Date().toISOString(),
      }
    ]);

    return true;
  };

  const login = async (email: string) => {
    // Standard mock login
    setUserEmail(email);
    setIsAuthenticated(true);
    // Restore dev default tenant
    setCurrentTenant({
      id: "tenant-dev-123",
      company_name: "Apex Healthcare MI",
      stripe_customer_id: "cus_mock_8899",
      subscription_tier: "free_prototype",
      subscription_status: "active",
      created_at: new Date().toISOString(),
    });
    setCurrentUser({
      id: "user-dev-999",
      tenant_id: "tenant-dev-123",
      first_name: "Sarah",
      last_name: "Jenkins",
      role: "owner",
      created_at: new Date().toISOString(),
    });
    return true;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCurrentTenant(null);
  };

  const setSubscriptionTier = (tier: Tenant["subscription_tier"]) => {
    if (!currentTenant) return;
    setCurrentTenant((prev) => prev ? { ...prev, subscription_tier: tier } : null);
    setActiveSimulationMessage(`Switched tenant subscription level to: ${tier.toUpperCase()}`);
    setTimeout(() => setActiveSimulationMessage(null), 3500);
  };

  // Streaming Call Simulator
  const simulateInboundCall = (
    transcriptLines: string[],
    newPatientData: {
      first_name: string;
      last_name: string;
      dob: string;
      hours: number;
      codes: string[];
      payer_id: string;
    }
  ) => {
    // SaaS Rule Gating: Check monthly intake quota in Free Tier
    if (currentTenant?.subscription_tier === "free_prototype" && monthlyIntakeCount >= 3) {
      setActiveSimulationMessage("LIMIT BLOCKED: Free Prototype Tier is capped at 3 patient records.");
      setTimeout(() => setActiveSimulationMessage(null), 4000);
      return;
    }

    // SaaS Rule Gating: Check monthly intake quota in Growth Tier (capped at 100, let's say we simulate hitting it)
    if (currentTenant?.subscription_tier === "growth" && monthlyIntakeCount >= 100) {
      setActiveSimulationMessage("LIMIT BLOCKED: Growth Tier monthly limit of 100 intakes reached.");
      setTimeout(() => setActiveSimulationMessage(null), 4000);
      return;
    }

    setIsStreamingCall(true);
    setCallStreamTranscript("");

    let lineIndex = 0;
    const interval = setInterval(() => {
      if (lineIndex < transcriptLines.length) {
        setCallStreamTranscript((prev) => prev + (prev ? "\n" : "") + transcriptLines[lineIndex]);
        lineIndex++;
      } else {
        clearInterval(interval);
        setIsStreamingCall(false);

        // Add the Patient & Care Plan to our isolated database list
        const newPatientId = `pat-${Math.random().toString(36).substr(2, 9)}`;
        const newPlanId = `plan-${Math.random().toString(36).substr(2, 9)}`;

        const newPatient: Patient = {
          id: newPatientId,
          tenant_id: currentTenant?.id || "tenant-dev-123",
          first_name: newPatientData.first_name,
          last_name: newPatientData.last_name,
          date_of_birth: newPatientData.dob,
          payer_id: newPatientData.payer_id,
          status: "INTAKE_PENDING",
          created_at: new Date().toISOString(),
        };

        const newCarePlan: CarePlan = {
          id: newPlanId,
          tenant_id: currentTenant?.id || "tenant-dev-123",
          patient_id: newPatientId,
          hours_per_week: newPatientData.hours,
          icd10_codes: newPatientData.codes,
          fax_sent_at: null,
          signature_received_at: null,
          billing_locked: true,
        };

        setPatients((prev) => [...prev, newPatient]);
        setCarePlans((prev) => [...prev, newCarePlan]);
        setMonthlyIntakeCount((prev) => prev + 1);

        logAuditAction(`${newPatientData.first_name} ${newPatientData.last_name}`, "VIEW_PHI");
        setActiveSimulationMessage(`Successfully processed call! Created intake card for ${newPatientData.first_name} ${newPatientData.last_name}`);
        setTimeout(() => setActiveSimulationMessage(null), 3000);
      }
    }, 1200);
  };

  // Operational Dashboard actions
  const updateCarePlanHours = (planId: string, hours: number) => {
    setCarePlans((prev) =>
      prev.map((p) => {
        if (p.id === planId) {
          const patient = patients.find((pat) => pat.id === p.patient_id);
          logAuditAction(patient ? `${patient.first_name} ${patient.last_name}` : "Patient", "UPDATE_CARE_PLAN");
          return { ...p, hours_per_week: hours };
        }
        return p;
      })
    );
  };

  const sendFaxToPhysician = (patientId: string) => {
    // SaaS Rule Gating: Free prototype cannot send faxes (blocked)
    if (currentTenant?.subscription_tier === "free_prototype") {
      setActiveSimulationMessage("BLOCKED: Automated e-faxing requires Growth or Enterprise subscription.");
      setTimeout(() => setActiveSimulationMessage(null), 4000);
      return;
    }

    setCarePlans((prev) =>
      prev.map((p) => {
        if (p.patient_id === patientId) {
          const patient = patients.find((pat) => pat.id === patientId);
          logAuditAction(patient ? `${patient.first_name} ${patient.last_name}` : "Patient", "FAX_SENT");
          return { ...p, fax_sent_at: new Date().toISOString() };
        }
        return p;
      })
    );

    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === patientId) {
          return { ...p, status: "PENDING_MD_SIGNATURE" };
        }
        return p;
      })
    );
  };

  const receivePhysicianSignature = (patientId: string) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;

    setCarePlans((prev) =>
      prev.map((p) => {
        if (p.patient_id === patientId) {
          logAuditAction(`${patient.first_name} ${patient.last_name}`, "SIGNATURE_CAPTURED");
          return {
            ...p,
            signature_received_at: new Date().toISOString(),
            billing_locked: false,
          };
        }
        return p;
      })
    );

    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === patientId) {
          return { ...p, status: "COMPLIANT_ACTIVE" };
        }
        return p;
      })
    );
  };

  const exportBillingRecord = (patientId: string) => {
    const patient = patients.find((p) => p.id === patientId);
    const plan = carePlans.find((cp) => cp.patient_id === patientId);

    if (!patient || !plan) {
      return { success: false, error: "Patient or Care Plan not found" };
    }

    // Enterprise tier bypass or check
    if (plan.billing_locked) {
      logAuditAction(`${patient.first_name} ${patient.last_name}`, "EXPORT_BILLING");
      return {
        success: false,
        error: "Billing File Locked: Missing signed CMS-485 Plan of Care document.",
      };
    }

    logAuditAction(`${patient.first_name} ${patient.last_name}`, "EXPORT_BILLING");
    return { success: true };
  };

  const logPHIAccess = (patientId: string, action: AuditLog["action"]) => {
    const patient = patients.find((p) => p.id === patientId);
    if (patient) {
      logAuditAction(`${patient.first_name} ${patient.last_name}`, action);
    }
  };

  const clearAuditLogs = () => {
    setAuditLogs([]);
  };

  return (
    <SaaSContext.Provider
      value={{
        isAuthenticated,
        currentTenant,
        currentUser,
        userEmail,
        payers: GLOBAL_PAYERS,
        complianceRules,
        patients,
        carePlans,
        auditLogs,
        monthlyIntakeCount,
        callStreamTranscript,
        isStreamingCall,
        activeSimulationMessage,
        register,
        login,
        logout,
        setSubscriptionTier,
        simulateInboundCall,
        updateCarePlanHours,
        sendFaxToPhysician,
        receivePhysicianSignature,
        exportBillingRecord,
        logPHIAccess,
        clearAuditLogs,
      }}
    >
      {children}
    </SaaSContext.Provider>
  );
};

export const useSaaS = () => {
  const context = useContext(SaaSContext);
  if (!context) {
    throw new Error("useSaaS must be used within a SaaSProvider");
  }
  return context;
};
