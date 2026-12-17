import Link from "next/link";
import { Stethoscope, Search, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#28328C]/10 text-[#28328C]">
        <Stethoscope className="h-8 w-8 text-[#14BEF0]" />
      </div>
      <span className="mt-5 inline-block rounded-full bg-[#14BEF0]/15 px-3 py-1 text-xs font-semibold text-[#28328C]">
        Coming Soon / Listing Unavailable
      </span>
      <h1 className="mt-3 text-2xl font-extrabold text-[#28328C] sm:text-3xl">
        We&apos;re Expanding Across Bihar
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        This page or healthcare listing is not available yet or has been moved. Search verified
        doctors, clinics, hospitals, and labs across all 38 districts of Bihar below.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/search">
          <Button variant="teal">
            <Search className="h-4 w-4" /> Explore Directory
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline">
            <Home className="h-4 w-4" /> Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
