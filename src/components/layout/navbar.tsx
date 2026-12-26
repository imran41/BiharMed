"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Building2, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#FFFFFF]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/biharmed-icon.png"
              alt="Dizcura"
              width={40}
              height={40}
              fetchPriority="high"
              className="h-10 w-10 rounded-lg object-contain sm:hidden"
            />
            <img
              src="/biharmed-logo.png"
              alt="Dizcura - Find, Book, Consult"
              width={165}
              height={44}
              fetchPriority="high"
              className="hidden h-11 w-auto object-contain sm:block"
            />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
            <Link href="/search" className="hover:text-[#14BEF0] transition-colors">
              Explore Directory
            </Link>
            <Link href="/search?businessType=DOCTOR" className="hover:text-[#14BEF0] transition-colors">
              Doctors
            </Link>
            <Link href="/search?category=hospitals" className="hover:text-[#14BEF0] transition-colors">
              Hospitals
            </Link>
            <Link href="/search?category=diagnostic-centres" className="hover:text-[#14BEF0] transition-colors">
              Diagnostics
            </Link>
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {!session?.user ? (
            <>
              <Link href="/register?role=BUSINESS_OWNER">
                <Button variant="outline" size="sm" className="border-[#0369A1] text-[#28328C] hover:bg-[#F5F7FA]">
                  <Building2 className="h-4 w-4 text-[#0369A1]" />
                  Doctor Sign Up
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm">Sign In</Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/my-appointments">
                <Button variant="outline" size="sm">
                  My Appointments
                </Button>
              </Link>
              {session.user.role === "BUSINESS_OWNER" && (
                <Link href="/dashboard">
                  <Button variant="teal" size="sm">
                    <Building2 className="h-4 w-4" />
                    Doctor Dashboard
                  </Button>
                </Link>
              )}
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                <span>{session.user.name}</span>
                <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800">
                  {session.user.role === "BUSINESS_OWNER" ? "DOCTOR" : session.user.role === "CUSTOMER" ? "PATIENT" : session.user.role}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  await signOut({ redirect: false });
                  window.location.href = "/";
                }}
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <Link href="/search" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700">
              Explore Directory
            </Link>
            <Link href="/search?businessType=DOCTOR" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700">
              Doctors
            </Link>
            <Link href="/search?category=hospitals" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700">
              Hospitals
            </Link>
            <Link href="/search?category=diagnostic-centres" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700">
              Diagnostics
            </Link>
            <hr className="border-slate-200" />
            {!session?.user ? (
              <div className="flex flex-col gap-2">
                <Link href="/register?role=BUSINESS_OWNER" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full border-teal-600 text-teal-700">
                    Doctor Sign Up
                  </Button>
                </Link>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Sign In</Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/my-appointments" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">My Appointments</Button>
                </Link>
                {session.user.role === "BUSINESS_OWNER" && (
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    <Button variant="teal" className="w-full">Doctor Dashboard</Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  onClick={async () => {
                    await signOut({ redirect: false });
                    window.location.href = "/";
                  }}
                >
                  Sign Out ({session.user.name})
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
