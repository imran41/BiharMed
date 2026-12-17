"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, MapPin, Navigation } from "lucide-react";

export function AutoLocateNearest({
  hasCoords,
  hasManualLocation,
}: {
  hasCoords: boolean;
  hasManualLocation: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"idle" | "locating" | "denied">("idle");

  function requestLocation(forcePrompt = false) {
    if (typeof window === "undefined" || !window.isSecureContext || !navigator.geolocation) {
      setStatus("denied");
      return;
    }

    if (!forcePrompt && sessionStorage.getItem("biharmed_gps_declined") === "1") {
      setStatus("denied");
      return;
    }

    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        sessionStorage.removeItem("biharmed_gps_declined");
        const params = new URLSearchParams(searchParams.toString());
        params.set("lat", pos.coords.latitude.toFixed(6));
        params.set("lng", pos.coords.longitude.toFixed(6));
        params.set("sort", "distance");
        params.delete("page");
        router.replace(`/search?${params.toString()}`);
      },
      () => {
        sessionStorage.setItem("biharmed_gps_declined", "1");
        setStatus("denied");
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }

  useEffect(() => {
    if (!hasCoords && !hasManualLocation) {
      requestLocation(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasCoords, hasManualLocation]);

  if (hasManualLocation) {
    return null;
  }

  if (hasCoords) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800">
        <span className="flex items-center gap-1.5 font-medium">
          <Navigation className="h-3.5 w-3.5 text-emerald-600" />
          Showing nearest services sorted by distance (closest to farthest).
        </span>
      </div>
    );
  }

  if (status === "locating") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#14BEF0]/40 bg-sky-50 px-4 py-2 text-xs font-medium text-[#28328C]">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#14BEF0]" />
        Requesting your current location to show nearest services first...
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[#14BEF0]" />
          Allow location access to sort services from nearest to farthest.
        </span>
        <button
          type="button"
          onClick={() => requestLocation(true)}
          className="font-semibold text-[#14BEF0] hover:underline cursor-pointer"
        >
          Use Current Location
        </button>
      </div>
    );
  }

  return null;
}
