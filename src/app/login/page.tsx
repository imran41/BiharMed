"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signInWithGoogleFirebase } from "@/lib/firebase-client";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [googleRole, setGoogleRole] = useState<"CUSTOMER" | "BUSINESS_OWNER">("CUSTOMER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleGoogleFirebaseLogin() {
    setError("");
    setLoading(true);
    try {
      const firebaseIdToken = await signInWithGoogleFirebase();
      const res = await signIn("credentials", {
        firebaseIdToken,
        requestedRole: googleRole,
        redirect: false,
      });
      if (res?.error) {
        setError("Firebase sign-in failed or account is disabled.");
      } else {
        router.push(googleRole === "BUSINESS_OWNER" ? "/dashboard" : "/");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Firebase Google login failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        identifier,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email/phone or password.");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(email: string, pass: string) {
    setIdentifier(email);
    setPassword(pass);
    setError("");
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <img
            src="/biharmed-icon.png"
            alt="BiharMed"
            className="mx-auto h-16 w-16 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm object-contain"
          />
          <h1 className="mt-4 text-2xl font-bold text-[#28328C]">Sign in to BiharMed</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in as a Patient or Doctor to manage appointments and enquiries.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account Login</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email or Phone Number
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or +91..."
                    className="pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-9"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setGoogleRole("CUSTOMER")}
                  className={`rounded-lg border py-1.5 font-semibold cursor-pointer ${
                    googleRole === "CUSTOMER"
                      ? "border-[#14BEF0] bg-[#F5F7FA] text-[#28328C]"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  Patient
                </button>
                <button
                  type="button"
                  onClick={() => setGoogleRole("BUSINESS_OWNER")}
                  className={`rounded-lg border py-1.5 font-semibold cursor-pointer ${
                    googleRole === "BUSINESS_OWNER"
                      ? "border-[#28328C] bg-[#F5F7FA] text-[#28328C]"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  Doctor
                </button>
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={loading}
                onClick={handleGoogleFirebaseLogin}
              >
                Continue with Google
              </Button>
            </div>

            <div className="mt-4 text-center text-sm text-slate-600">
              New to BiharMed?{" "}
              <Link href="/register" className="font-semibold text-blue-700 hover:underline">
                Create an account
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
          <p className="font-semibold text-blue-900">Demo Credentials (Development Only)</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("customer@meddial.in", "Customer@123")}
              className="rounded-lg border border-blue-200 bg-white px-2 py-1.5 font-medium hover:bg-blue-100 cursor-pointer"
            >
              Patient
            </button>
            <button
              type="button"
              onClick={() => fillDemo("owner1@meddial.in", "Owner@123")}
              className="rounded-lg border border-teal-200 bg-white px-2 py-1.5 font-medium text-teal-800 hover:bg-teal-50 cursor-pointer"
            >
              Doctor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
