"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { FileCheck2 } from "lucide-react";

export function LegalReacceptBanner() {
  const { status } = useSession();
  const [visible, setVisible] = useState(false);
  const [privacyVersion, setPrivacyVersion] = useState("1.0-draft");
  const [termsVersion, setTermsVersion] = useState("1.0-draft");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      setVisible(false);
      return;
    }

    let cancelled = false;
    fetch("/api/privacy/reaccept")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.needsReaccept) {
          setPrivacyVersion(data.privacyVersion || "1.0-draft");
          setTermsVersion(data.termsVersion || "1.0-draft");
          setVisible(true);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [status]);

  if (!visible) return null;

  async function handleAccept() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/privacy/reaccept", { method: "POST" });
      if (res.ok) {
        setVisible(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="region"
      aria-label="Updated Privacy Policy and Terms notice"
      className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-950"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4 w-4 shrink-0 text-amber-700" />
          <p>
            Our{" "}
            <Link href="/privacy" className="font-semibold underline">
              Privacy Policy (v{privacyVersion})
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="font-semibold underline">
              Terms of Use (v{termsVersion})
            </Link>{" "}
            have been updated [DRAFT - needs lawyer review]. Please review and confirm to continue.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/privacy-data"
            className="rounded-md border border-amber-300 bg-white px-2.5 py-1 font-medium text-amber-900 hover:bg-amber-100"
          >
            Manage Consent
          </Link>
          <button
            type="button"
            disabled={submitting}
            onClick={handleAccept}
            className="rounded-md bg-[#28328C] px-3 py-1 font-semibold text-white hover:bg-[#1e266d] disabled:opacity-50"
          >
            {submitting ? "Saving..." : "I Accept Updated Policies"}
          </button>
        </div>
      </div>
    </div>
  );
}
