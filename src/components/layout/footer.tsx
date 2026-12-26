import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#1F2770] bg-[#28328C] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <Link href="/" className="inline-block rounded-xl bg-white px-3 py-2 shadow-sm">
              <img
                src="/biharmed-logo.png"
                alt="Dizcura"
                width={160}
                height={102}
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="mt-3 text-sm text-blue-100/80">
              India&apos;s local healthcare business discovery directory. Find verified doctors, clinics, hospitals, diagnostic centres, and pharmacies near you.
            </p>
            <div className="mt-4 space-y-1 text-xs text-blue-100/85">
              <p>General: <a href="mailto:info@dizcura.in" className="hover:text-teal-300 underline">info@dizcura.in</a></p>
              <p>Support: <a href="mailto:support@dizcura.in" className="hover:text-teal-300 underline">support@dizcura.in</a></p>
              <p>Doctors: <a href="mailto:doctors@dizcura.in" className="hover:text-teal-300 underline">doctors@dizcura.in</a></p>
              <p>Grievance: <a href="mailto:grievance@dizcura.in" className="hover:text-teal-300 underline">grievance@dizcura.in</a></p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Popular Categories
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/search?category=general-physicians" className="hover:text-teal-400">General Physicians</Link></li>
              <li><Link href="/search?category=cardiologists" className="hover:text-teal-400">Cardiologists</Link></li>
              <li><Link href="/search?category=dermatologists" className="hover:text-teal-400">Dermatologists</Link></li>
              <li><Link href="/search?category=hospitals" className="hover:text-teal-400">Hospitals</Link></li>
              <li><Link href="/search?category=diagnostic-centres" className="hover:text-teal-400">Diagnostic Centres</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Top Bihar Cities
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/search?city=Patna" className="hover:text-teal-400">Healthcare in Patna</Link></li>
              <li><Link href="/search?city=Darbhanga" className="hover:text-teal-400">Healthcare in Darbhanga</Link></li>
              <li><Link href="/search?city=Muzaffarpur" className="hover:text-teal-400">Healthcare in Muzaffarpur</Link></li>
              <li><Link href="/search?city=Gaya" className="hover:text-teal-400">Healthcare in Gaya</Link></li>
              <li><Link href="/search?city=Bhagalpur" className="hover:text-teal-400">Healthcare in Bhagalpur</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              For Businesses &amp; Trust
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-teal-400">About Us</Link></li>
              <li><Link href="/faq" className="hover:text-teal-400">FAQ (English &amp; हिंदी)</Link></li>
              <li><Link href="/register?role=BUSINESS_OWNER" className="hover:text-teal-400">Register Healthcare Listing</Link></li>
              <li><Link href="/dashboard" className="hover:text-teal-400">Business Owner Dashboard</Link></li>
              <li><Link href="/login" className="hover:text-teal-400">Sign In</Link></li>
              <li><Link href="/privacy-data" className="hover:text-teal-400">Privacy &amp; Data</Link></li>
              <li><Link href="/terms" className="hover:text-teal-400">Terms of Use</Link></li>
              <li><Link href="/privacy" className="hover:text-teal-400">Privacy Policy</Link></li>
              <li><Link href="/medical-disclaimer" className="hover:text-teal-400">Medical Disclaimer</Link></li>
              <li><Link href="/refund-policy" className="hover:text-teal-400">Refund Policy</Link></li>
              <li><Link href="/content-policy" className="hover:text-teal-400">Listing Content Policy</Link></li>
              <li><Link href="/grievance-redressal" className="hover:text-teal-400">Grievance Redressal</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-teal-400">XML Sitemap</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-100/70">
          <p>© {new Date().getFullYear()} Dizcura Healthcare Directory. All rights reserved.</p>
          <p>Medical rankings are never sold; sponsored placements are always clearly labeled.</p>
        </div>
      </div>
    </footer>
  );
}
