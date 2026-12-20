"use client";

// [DRAFT - needs lawyer review]
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem("biharmed_analytics_consent")) return;

    fetch("/api/privacy/analytics-status")
      .then((r) => (r.ok ? r.json() : { analyticsEnabled: false }))
      .then((d) => {
        if (d.analyticsEnabled) setVisible(true);
      })
      .catch(() => {});
  }, []);

  if (!visible) return null;

  function choose(decision: "accepted" | "rejected") {
    localStorage.setItem("biharmed_analytics_consent", decision);
    setVisible(false);
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:flex sm:items-center sm:justify-between sm:gap-4">
      <p className="text-xs text-slate-700 leading-relaxed">
        We use optional analytics cookies only with your consent to understand site usage. You can
        change this anytime. See our{" "}
        <Link href="/privacy" className="font-semibold text-[#14BEF0] underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex shrink-0 items-center gap-2 sm:mt-0">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="border-[#28328C] text-[#28328C]"
          onClick={() => choose("rejected")}
        >
          Reject Non-Essential
        </Button>
        <Button
          type="button"
          size="sm"
          variant="teal"
          onClick={() => choose("accepted")}
        >
          Accept Analytics
        </Button>
      </div>
    </div>
  );
}
