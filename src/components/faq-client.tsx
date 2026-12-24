"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle } from "lucide-react";

export interface FaqEntry {
  id: string;
  category: "patients" | "doctors" | "privacy";
  questionEn: string;
  answerEn: string;
  questionHi: string;
  answerHi: string;
}

export function FaqClient({ items }: { items: FaqEntry[] }) {
  const [lang, setLang] = useState<"both" | "en" | "hi">("both");
  const [cat, setCat] = useState<"all" | "patients" | "doctors" | "privacy">("all");
  const [openId, setOpenId] = useState<string | null>(items[0]?.id || null);

  const filtered = items.filter((item) => cat === "all" || item.category === cat);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: "All Topics / सभी विषय" },
              { key: "patients", label: "For Patients / मरीजों के लिए" },
              { key: "doctors", label: "For Doctors & Clinics / डॉक्टरों के लिए" },
              { key: "privacy", label: "Privacy & Safety / गोपनीयता" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setCat(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                cat === tab.key
                  ? "bg-[#28328C] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {(
            [
              { key: "both", label: "EN + हिंदी" },
              { key: "en", label: "English" },
              { key: "hi", label: "हिंदी" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setLang(opt.key)}
              className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                lang === opt.key ? "bg-[#14BEF0] text-white" : "text-slate-600"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-start justify-between gap-4 p-4 text-left cursor-pointer hover:bg-slate-50/70"
              >
                <div className="space-y-1">
                  {(lang === "both" || lang === "en") && (
                    <h2 className="text-sm sm:text-base font-bold text-[#28328C] flex items-start gap-2">
                      <HelpCircle className="h-4 w-4 shrink-0 text-[#14BEF0] mt-1" />
                      <span>{item.questionEn}</span>
                    </h2>
                  )}
                  {(lang === "both" || lang === "hi") && (
                    <p
                      className={`${
                        lang === "hi"
                          ? "text-sm sm:text-base font-bold text-[#28328C]"
                          : "text-sm font-semibold text-slate-700 pl-6"
                      }`}
                    >
                      {item.questionHi}
                    </p>
                  )}
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                    isOpen ? "rotate-180 text-[#28328C]" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-4 space-y-3 text-sm text-slate-700 leading-relaxed">
                  {(lang === "both" || lang === "en") && <p>{item.answerEn}</p>}
                  {(lang === "both" || lang === "hi") && (
                    <p className="text-slate-800">{item.answerHi}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Helpful CTA */}
      <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-[#28328C] to-[#1e266d] p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-base font-bold">Still have questions? / क्या आपका कोई और प्रश्न है?</h3>
          <p className="text-xs text-blue-100 mt-1">
            Search verified doctors across Bihar or reach our Grievance &amp; Support team.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/search"
            className="rounded-lg bg-[#14BEF0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0ea5d3]"
          >
            Find Doctors
          </Link>
          <Link
            href="/grievance-redressal"
            className="rounded-lg border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
