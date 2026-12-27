"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Building2, User, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signInWithGoogleFirebase } from "@/lib/firebase-client";
import { INDIA_STATES, INDIA_DISTRICTS_BY_STATE } from "@/lib/india-locations";
import {
  DpdpConsentBlock,
  DpdpConsentState,
} from "@/components/compliance/dpdp-consent-block";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole =
    searchParams.get("role") === "BUSINESS_OWNER" ? "BUSINESS_OWNER" : "CUSTOMER";

  const [role, setRole] = useState<"CUSTOMER" | "BUSINESS_OWNER">(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [medicalRegNo, setMedicalRegNo] = useState("");
  const [docState, setDocState] = useState("Bihar");
  const [docDistrict, setDocDistrict] = useState("Patna");
  const [docCity, setDocCity] = useState("");
  const [docArea, setDocArea] = useState("");
  const [consents, setConsents] = useState<DpdpConsentState>({
    bookingConsent: false,
    remindersConsent: false,
    marketingConsent: false,
    isMinor: false,
    guardianName: "",
    language: "en",
  });

  const [step, setStep] = useState<"FORM" | "OTP">("FORM");
  const [otp, setOtp] = useState("");
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!consents.bookingConsent) {
      setError("Please accept the required account consent.");
      return;
    }
    if (consents.isMinor && !consents.guardianName.trim()) {
      setError("Parent / legal guardian name is required for users under 18.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone || undefined,
          password,
          role,
          companyName: role === "BUSINESS_OWNER" ? companyName : undefined,
          medicalRegNo: role === "BUSINESS_OWNER" ? medicalRegNo : undefined,
          state: role === "BUSINESS_OWNER" ? docState : undefined,
          district: role === "BUSINESS_OWNER" ? docDistrict : undefined,
          city: role === "BUSINESS_OWNER" ? docCity : undefined,
          area: role === "BUSINESS_OWNER" ? docArea : undefined,
          consentAccepted: consents.bookingConsent,
          consents,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
      } else {
        if (data.pendingToken) setPendingToken(data.pendingToken);
        if (data.emailSent === false && data.message) {
          setError(data.message);
        }
        setStep("OTP");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp,
          ...(pendingToken ? { pendingToken } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "OTP verification failed");
      } else {
        const loginRes = await signIn("credentials", {
          identifier: email,
          password,
          redirect: false,
        });
        if (loginRes?.error) {
          router.push("/login");
        } else {
          router.push(role === "BUSINESS_OWNER" ? "/dashboard" : "/");
          router.refresh();
        }
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <img
            src="/biharmed-icon.png"
            alt="Dizcura"
            className="mx-auto h-16 w-16 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm object-contain"
          />
          <h1 className="mt-4 text-2xl font-bold text-[#28328C]">
            {step === "FORM" ? "Create your Dizcura Account" : "Verify OTP"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {step === "FORM"
              ? "Join as a Patient or Doctor."
              : `Enter the 6-digit verification code sent to ${email}`}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {step === "FORM" ? "Registration Details" : "OTP Verification"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {step === "FORM" ? (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("CUSTOMER")}
                    className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium cursor-pointer transition-colors ${
                      role === "CUSTOMER"
                        ? "border-blue-700 bg-blue-50 text-blue-800"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <User className="h-4 w-4" />
                    Patient
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("BUSINESS_OWNER")}
                    className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium cursor-pointer transition-colors ${
                      role === "BUSINESS_OWNER"
                        ? "border-teal-700 bg-teal-50 text-teal-800"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Building2 className="h-4 w-4" />
                    Doctor
                  </button>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Full Name *
                    </label>
                    <Input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dr. / Mr. / Ms."
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Phone Number
                    </label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+9198XXXXXXXX"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Email Address *
                  </label>
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Password (min 6 chars) *
                  </label>
                  <Input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>

                {role === "BUSINESS_OWNER" && (
                  <div className="grid grid-cols-1 gap-4 rounded-lg border border-teal-200 bg-teal-50/50 p-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-teal-900">
                        Clinic / Hospital / Company Name
                      </label>
                      <Input
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. City Care Clinic"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-teal-900">
                        Medical Reg. / License No.
                      </label>
                      <Input
                        value={medicalRegNo}
                        onChange={(e) => setMedicalRegNo(e.target.value)}
                        placeholder="e.g. WBMC-12345"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-teal-900">
                        State *
                      </label>
                      <select
                        required
                        value={docState}
                        onChange={(e) => {
                          const nextState = e.target.value;
                          setDocState(nextState);
                          setDocDistrict(INDIA_DISTRICTS_BY_STATE[nextState]?.[0] || "");
                        }}
                        className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                      >
                        {INDIA_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-teal-900">
                        District *
                      </label>
                      {INDIA_DISTRICTS_BY_STATE[docState]?.length ? (
                        <select
                          required
                          value={docDistrict}
                          onChange={(e) => setDocDistrict(e.target.value)}
                          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                        >
                          <option value="">Select District</option>
                          {INDIA_DISTRICTS_BY_STATE[docState].map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Input
                          required
                          value={docDistrict}
                          onChange={(e) => setDocDistrict(e.target.value)}
                          placeholder="Enter District"
                        />
                      )}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-teal-900">
                        City / Town *
                      </label>
                      <Input
                        required
                        value={docCity}
                        onChange={(e) => setDocCity(e.target.value)}
                        placeholder="e.g. Patna, Darbhanga, Pune"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-teal-900">
                        Area / Locality *
                      </label>
                      <Input
                        required
                        value={docArea}
                        onChange={(e) => setDocArea(e.target.value)}
                        placeholder="e.g. Boring Road, Kankarbagh"
                      />
                    </div>
                  </div>
                )}

                <DpdpConsentBlock
                  value={consents}
                  onChange={setConsents}
                  mode={role === "BUSINESS_OWNER" ? "doctor_signup" : "signup"}
                />

                <Button type="submit" variant={role === "BUSINESS_OWNER" ? "teal" : "default"} className="w-full" disabled={loading}>
                  {loading ? "Sending OTP..." : "Register & Send OTP"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={loading}
                  onClick={async () => {
                    setError("");
                    setLoading(true);
                    try {
                      const firebaseIdToken = await signInWithGoogleFirebase();
                      const res = await signIn("credentials", {
                        firebaseIdToken,
                        requestedRole: role,
                        redirect: false,
                      });
                      if (res?.error) setError("Firebase sign-up failed.");
                      else {
                        router.push(role === "BUSINESS_OWNER" ? "/dashboard" : "/");
                        router.refresh();
                      }
                    } catch (err) {
                      setError(err instanceof Error ? err.message : "Firebase Google sign-up failed.");
                    } finally {
                      setLoading(false);
                    }
                  }}
                >
                  Continue with Google as {role === "BUSINESS_OWNER" ? "Doctor" : "Patient"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                {devOtp && (
                  <div className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Dev Mode OTP: <strong className="font-mono text-base">{devOtp}</strong>
                    </span>
                  </div>
                )}
                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    6-Digit OTP
                  </label>
                  <Input
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="text-center font-mono text-lg tracking-widest"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Verifying..." : "Verify OTP & Continue"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={loading}
                  onClick={async () => {
                    setError("");
                    setLoading(true);
                    try {
                      const res = await fetch("/api/auth/resend-otp", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          email,
                          ...(pendingToken ? { pendingToken } : {}),
                        }),
                      });
                      const data = await res.json();
                      if (!res.ok) setError(data.error || "Failed to resend OTP");
                      else {
                        if (data.pendingToken) setPendingToken(data.pendingToken);
                        setError("");
                      }
                    } catch {
                      setError("Network error while resending OTP.");
                    } finally {
                      setLoading(false);
                    }
                  }}
                >
                  Resend OTP to Email
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full text-xs text-slate-500"
                  disabled={loading}
                  onClick={() => {
                    setStep("FORM");
                    setPendingToken(null);
                    setOtp("");
                    setError("");
                  }}
                >
                  Cancel &amp; Edit Registration Details
                </Button>
              </form>
            )}

            <div className="mt-4 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-blue-700 hover:underline">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
