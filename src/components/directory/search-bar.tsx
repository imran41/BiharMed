"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Navigation, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LocationOption {
  id: string;
  city: string;
  locality: string;
  area: string;
  pinCode: string;
}

interface SearchBarProps {
  initialQuery?: string;
  initialLocation?: string;
  compact?: boolean;
}

export function SearchBar({
  initialQuery = "",
  initialLocation = "",
  compact = false,
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [locationText, setLocationText] = useState(initialLocation);
  const [suggestions, setSuggestions] = useState<LocationOption[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/locations?q=${encodeURIComponent(locationText)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.locations || []);
        }
      } catch {
        // ignore abort
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [locationText]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());

    const loc = locationText.trim();
    if (loc && loc !== "Near Me (GPS)") {
      if (/^\d{6}$/.test(loc)) {
        params.set("pinCode", loc);
      } else if (loc.includes(",")) {
        const [localityPart, cityPart] = loc.split(",").map((s) => s.trim());
        if (localityPart) params.set("locality", localityPart);
        if (cityPart) params.set("city", cityPart);
      } else {
        params.set("city", loc);
      }
    }

    if (coords) {
      params.set("lat", String(coords.lat));
      params.set("lng", String(coords.lng));
      params.set("sort", "distance");
    }

    router.push(`/search?${params.toString()}`);
  }

  function handleUseGps() {
    if (typeof window !== "undefined" && !window.isSecureContext) {
      alert("GPS requires HTTPS or http://localhost. Please open the site on localhost or HTTPS, or search manually by city/PIN code.");
      return;
    }
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setCoords(nextCoords);
        setLocationText("Near Me (GPS)");
        setGpsLoading(false);
        setShowSuggestions(false);

        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        params.set("lat", String(nextCoords.lat));
        params.set("lng", String(nextCoords.lng));
        params.set("sort", "distance");
        router.push(`/search?${params.toString()}`);
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) {
          alert("Location permission denied in your browser. Allow location access for this site or search manually by city, locality, or PIN code.");
        } else if (err.code === 2) {
          alert("Location unavailable from your device/OS (e.g. macOS Location Services disabled). You can search manually by city, locality, or PIN code.");
        } else {
          alert("Location request timed out. Please try again or search manually by city, locality, or PIN code.");
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }

  return (
    <form
      onSubmit={handleSearch}
      className={`w-full rounded-2xl border border-slate-200 bg-white shadow-lg ${
        compact ? "p-2" : "p-2.5 sm:p-3"
      }`}
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        {/* Location input with autocomplete + optional GPS */}
        <div ref={wrapperRef} className="relative flex-1 md:max-w-xs">
          <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#14BEF0]" />
          <input
            type="text"
            value={locationText}
            onFocus={() => setShowSuggestions(true)}
            onChange={(e) => {
              setLocationText(e.target.value);
              setCoords(null);
              setShowSuggestions(true);
            }}
            placeholder="City, locality, or PIN code"
            className="h-12 w-full rounded-xl border border-slate-200 bg-[#F5F7FA] pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#14BEF0] focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={handleUseGps}
            title="Use GPS location"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
          >
            {gpsLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}
          </button>

          {showSuggestions && (
            <div className="absolute left-0 right-0 top-13 z-50 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              <button
                type="button"
                onClick={handleUseGps}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-teal-700 hover:bg-teal-50 cursor-pointer"
              >
                <Navigation className="h-3.5 w-3.5" />
                Use my current GPS location
              </button>
              <hr className="my-1 border-slate-100" />
              {suggestions.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    setLocationText(`${loc.locality}, ${loc.city}`);
                    setCoords(null);
                    setShowSuggestions(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50 cursor-pointer"
                >
                  <div>
                    <span className="font-medium text-slate-900">{loc.locality}</span>
                    <span className="text-slate-500">, {loc.city}</span>
                  </div>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                    {loc.pinCode}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Service / Doctor / Hospital search input */}
        <div className="relative flex-[2]">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#14BEF0]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search doctors, clinics, hospitals, diagnostics, pharmacies..."
            className="h-12 w-full rounded-xl border border-slate-200 bg-[#F5F7FA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#14BEF0] focus:bg-white focus:outline-none"
          />
        </div>

        <Button type="submit" size="lg" className="h-12 rounded-xl px-7 bg-[#0369A1] hover:bg-[#075985] text-white">
          <Search className="h-4 w-4" />
          Search
        </Button>
      </div>
    </form>
  );
}
