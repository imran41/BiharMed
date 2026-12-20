"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BIHAR_DISTRICTS } from "@/lib/utils";
import { INDIA_STATES, INDIA_DISTRICTS_BY_STATE } from "@/lib/india-locations";

interface CategoryOption {
  slug: string;
  name: string;
}

export function SearchFiltersSidebar({
  categories,
  cities,
  hasCoords,
}: {
  categories: CategoryOption[];
  cities: string[];
  hasCoords: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentBusinessType = searchParams.get("businessType") || "";
  const currentState = searchParams.get("state") || "";
  const currentCity = searchParams.get("city") || "";
  const currentMinRating = searchParams.get("minRating") || "";
  const currentVerified = searchParams.get("verified") === "true";
  const currentOpenNow = searchParams.get("openNow") === "true";
  const currentMaxFee = searchParams.get("maxFee") || "";
  const currentDistance = searchParams.get("maxDistanceKm") || "";

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    router.push(`/search?${params.toString()}`);
  }

  function handleStateChange(nextState: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!nextState) {
      params.delete("state");
    } else {
      params.set("state", nextState);
    }
    params.delete("city");
    params.delete("page");
    router.push(`/search?${params.toString()}`);
  }

  const districtOptions = currentState
    ? INDIA_DISTRICTS_BY_STATE[currentState] || []
    : Array.from(new Set([...cities, ...BIHAR_DISTRICTS])).sort();

  function resetAll() {
    router.push("/search");
  }

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <SlidersHorizontal className="h-4 w-4 text-blue-700" />
          Filters
        </h2>
        <button
          type="button"
          onClick={resetAll}
          className="flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Listing Type */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Listing Type
        </label>
        <select
          value={currentBusinessType}
          onChange={(e) => updateParam("businessType", e.target.value)}
          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-800"
        >
          <option value="">All Types</option>
          <option value="DOCTOR">Doctors</option>
          <option value="CLINIC">Clinics</option>
          <option value="HOSPITAL">Hospitals</option>
          <option value="DIAGNOSTIC_CENTRE">Diagnostic Centres</option>
          <option value="PATHOLOGY_LAB">Pathology Labs</option>
          <option value="PHARMACY">Pharmacies</option>
          <option value="PHYSIOTHERAPY">Physiotherapy Centres</option>
          <option value="VETERINARY">Veterinary Clinics</option>
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Category
        </label>
        <select
          value={currentCategory}
          onChange={(e) => updateParam("category", e.target.value)}
          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-800"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* State */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          State
        </label>
        <select
          value={currentState}
          onChange={(e) => handleStateChange(e.target.value)}
          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-800"
        >
          <option value="">All States</option>
          {INDIA_STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* District */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          District
        </label>
        <select
          value={currentCity}
          onChange={(e) => updateParam("city", e.target.value)}
          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-800"
        >
          <option value="">All Districts</option>
          {districtOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Quick Toggles */}
      <div className="space-y-2.5">
        <label className="flex items-center justify-between text-sm text-slate-700 cursor-pointer">
          <span>Verified Only</span>
          <input
            type="checkbox"
            checked={currentVerified}
            onChange={(e) => updateParam("verified", e.target.checked ? "true" : null)}
            className="h-4 w-4 rounded border-slate-300 accent-teal-600"
          />
        </label>
        <label className="flex items-center justify-between text-sm text-slate-700 cursor-pointer">
          <span>Open Now</span>
          <input
            type="checkbox"
            checked={currentOpenNow}
            onChange={(e) => updateParam("openNow", e.target.checked ? "true" : null)}
            className="h-4 w-4 rounded border-slate-300 accent-teal-600"
          />
        </label>
      </div>

      {/* Minimum Rating */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Minimum Rating
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: "Any", val: "" },
            { label: "4.0+", val: "4" },
            { label: "4.5+", val: "4.5" },
          ].map((r) => (
            <Button
              key={r.label}
              type="button"
              size="sm"
              variant={currentMinRating === r.val ? "default" : "outline"}
              onClick={() => updateParam("minRating", r.val || null)}
              className="text-xs"
            >
              {r.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Consultation Fee */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Max Consultation Fee
        </label>
        <select
          value={currentMaxFee}
          onChange={(e) => updateParam("maxFee", e.target.value || null)}
          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-800"
        >
          <option value="">Any Fee</option>
          <option value="500">Up to ₹500</option>
          <option value="1000">Up to ₹1,000</option>
          <option value="1500">Up to ₹1,500</option>
          <option value="3000">Up to ₹3,000</option>
        </select>
      </div>

      {/* Distance filter when GPS active */}
      {hasCoords && (
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Distance Radius
          </label>
          <select
            value={currentDistance}
            onChange={(e) => updateParam("maxDistanceKm", e.target.value || null)}
            className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-800"
          >
            <option value="">Any Distance</option>
            <option value="5">Within 5 km</option>
            <option value="10">Within 10 km</option>
            <option value="25">Within 25 km</option>
          </select>
        </div>
      )}
    </aside>
  );
}
