"use client";

// [DRAFT - needs lawyer review]
import { useCallback, useEffect, useState } from "react";
import {
  Download,
  ShieldCheck,
  Trash2,
  Mail,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PrivacyPayload {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    createdAt: string;
  } | null;
  enquiries: {
    id: string;
    enquiryType: string;
    status: string;
    appointmentStatus: string | null;
    preferredDate: string | null;
    createdAt: string;
    business: { name: string };
  }[];
  reviews: {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    business: { name: string };
  }[];
  consentRecords: {
    id: string;
    purpose: string;
    textVersion: string;
    language: string;
    status: "GIVEN" | "WITHDRAWN";
    isMinor: boolean;
    isGuardianConsent: boolean;
    guardianName: string | null;
    createdAt: string;
  }[];
  deletionRequests: {
    id: string;
    status: "PENDING" | "IN_PROGRESS" | "DONE";
    reason: string | null;
    expectedCompletionAt: string;
    createdAt: string;
  }[];
  grievance: {
    grievanceOfficerName: string;
    grievanceOfficerEmail: string;
    grievanceResponseTime: string;
  };
}

const PURPOSES = [
  { key: "BOOKING", label: "Booking & Account Processing" },
  { key: "REMINDERS", label: "Appointment Reminders (SMS / WhatsApp / Email)" },
  { key: "MARKETING", label: "Optional Health Updates & Offers" },
];

export function PrivacyDataClient() {
  const [data, setData] = useState<PrivacyPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [deleteReason, setDeleteReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/privacy");
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleConsent(purpose: string, nextStatus: "GIVEN" | "WITHDRAWN") {
    const res = await fetch("/api/privacy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purpose, status: nextStatus }),
    });
    if (res.ok) {
      setToast(`Consent ${nextStatus === "WITHDRAWN" ? "withdrawn" : "granted"} for ${purpose}.`);
      load();
    }
  }

  async function requestDeletion() {
    if (
      !window.confirm(
        "Are you sure you want to request account & personal data deletion? Anonymized appointment counts may be retained for legal/accounting purposes."
      )
    ) {
      return;
    }
    const res = await fetch("/api/privacy/delete-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: deleteReason }),
    });
    const json = await res.json();
    if (!res.ok) {
      setToast(json.error || "Failed to submit deletion request");
      return;
    }
    setToast("Account & data deletion request submitted.");
    setDeleteReason("");
    load();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-500">
        Loading your Privacy &amp; Data settings...
      </div>
    );
  }

  if (!data?.user) return null;

  const latestConsentByPurpose = new Map<string, "GIVEN" | "WITHDRAWN">();
  for (const r of data.consentRecords) {
    if (!latestConsentByPurpose.has(r.purpose)) {
      latestConsentByPurpose.set(r.purpose, r.status);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            DRAFT — Needs Lawyer Review
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#28328C]">
            Privacy &amp; Data Control Center
          </h1>
          <p className="text-sm text-slate-600">
            View your stored data, manage consent preferences, download JSON, or request deletion.
          </p>
        </div>
        <a href="/api/privacy/export" download>
          <Button variant="teal" size="sm">
            <Download className="h-4 w-4" /> Download My Data (JSON)
          </Button>
        </a>
      </div>

      {toast && (
        <div className="rounded-xl border border-[#14BEF0] bg-sky-50 px-4 py-2.5 text-sm font-medium text-[#28328C]">
          {toast}
        </div>
      )}

      {/* Stored Data Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base text-[#28328C]">1. Data Stored About You</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-slate-500">Name</span>
            <p className="font-semibold text-slate-900">{data.user.name}</p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Email</span>
            <p className="font-semibold text-slate-900">{data.user.email}</p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Mobile Number</span>
            <p className="font-semibold text-slate-900">{data.user.phone || "Not provided"}</p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Activity Stored</span>
            <p className="font-semibold text-slate-900">
              {data.enquiries.length} enquiries/appointments • {data.reviews.length} reviews
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Consent Management */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base text-[#28328C] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#14BEF0]" />
            2. Manage or Withdraw Consent
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {PURPOSES.map((p) => {
            const current = latestConsentByPurpose.get(p.key) || "NOT_RECORDED";
            return (
              <div
                key={p.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-800">{p.label}</p>
                  <p className="text-xs text-slate-500">
                    Current status:{" "}
                    <Badge
                      variant={
                        current === "GIVEN"
                          ? "success"
                          : current === "WITHDRAWN"
                            ? "destructive"
                            : "outline"
                      }
                    >
                      {current}
                    </Badge>
                  </p>
                </div>
                <div className="flex gap-2">
                  {current !== "WITHDRAWN" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleConsent(p.key, "WITHDRAWN")}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Withdraw Consent
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="teal"
                      onClick={() => toggleConsent(p.key, "GIVEN")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Give Consent
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Account & Data Deletion */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base text-rose-700 flex items-center gap-2">
            <Trash2 className="h-4 w-4" />
            3. Request Account &amp; Data Deletion
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-xs text-slate-600">
            Personal identifiers (name, phone, email) will be deleted or anonymized within{" "}
            <strong>7 days</strong>. Only anonymized appointment counts required for legal or
            accounting records are retained.
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Optional reason for leaving..."
              className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-xs"
            />
            <Button size="sm" variant="destructive" onClick={requestDeletion}>
              Request Account Deletion
            </Button>
          </div>

          {data.deletionRequests.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-slate-700">Your Deletion Requests:</p>
              {data.deletionRequests.map((dr) => (
                <div
                  key={dr.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    Expected completion:{" "}
                    <strong>{new Date(dr.expectedCompletionAt).toLocaleDateString("en-IN")}</strong>
                  </span>
                  <Badge variant={dr.status === "DONE" ? "success" : "warning"}>
                    {dr.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Grievance Officer */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base text-[#28328C] flex items-center gap-2">
            <Mail className="h-4 w-4 text-[#14BEF0]" />
            4. Grievance Officer Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-1 text-slate-700">
          <p>
            <strong>Name:</strong> {data.grievance.grievanceOfficerName}
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <a
              href={`mailto:${data.grievance.grievanceOfficerEmail}`}
              className="text-[#14BEF0] underline"
            >
              {data.grievance.grievanceOfficerEmail}
            </a>
          </p>
          <p>
            <strong>Expected Response Time:</strong> {data.grievance.grievanceResponseTime}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
