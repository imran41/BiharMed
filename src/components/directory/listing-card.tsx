"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  MapPin,
  Star,
  Clock,
  BadgeCheck,
  Navigation,
  Send,
  ChevronRight,
  Stethoscope,
  Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR, getGoogleMapsUrl } from "@/lib/utils";
import { EnquiryModal } from "./enquiry-modal";

export interface ListingCardBusiness {
  id: string;
  name: string;
  slug: string;
  businessType: string;
  description: string;
  logoUrl: string | null;
  phone: string;
  whatsappNumber: string | null;
  addressLine1: string;
  consultationFeeMin: number | null;
  consultationFeeMax: number | null;
  isVerified: boolean;
  isFeatured: boolean;
  isSponsored: boolean;
  averageRating: number;
  totalReviews: number;
  latitude: number | null;
  longitude: number | null;
  category: { name: string; slug: string };
  location: { city: string; locality: string; area: string; pinCode: string };
  openStatus: { isOpen: boolean; label: string };
  distanceKm?: number | null;
}

export function ListingCard({ business }: { business: ListingCardBusiness }) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [modalType, setModalType] = useState<"ENQUIRY" | "APPOINTMENT">("ENQUIRY");
  const [showPhone, setShowPhone] = useState(false);

  async function trackAction(action: "CALL_BUTTON_CLICK" | "WHATSAPP_BUTTON_CLICK") {
    try {
      await fetch("/api/enquiries/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId: business.id, action }),
      });
    } catch {
      // non-blocking
    }
  }

  function handleCallClick() {
    setShowPhone(true);
    trackAction("CALL_BUTTON_CLICK");
  }

  function handleWhatsAppClick() {
    trackAction("WHATSAPP_BUTTON_CLICK");
    const num = (business.whatsappNumber || business.phone).replace(/[^0-9]/g, "");
    const text = encodeURIComponent(
      `Hello ${business.name}, I found your listing on Dizcura and would like to enquire.`
    );
    window.open(`https://wa.me/${num}?text=${text}`, "_blank", "noopener,noreferrer");
  }

  const directionsUrl = getGoogleMapsUrl({
    latitude: business.latitude,
    longitude: business.longitude,
    query: `${business.name} ${business.addressLine1} ${business.location.locality} ${business.location.city}`,
  });

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
        <div className="flex flex-col gap-4 sm:flex-row">
          {/* Logo / Avatar */}
          <Link
            href={`/business/${business.slug}`}
            aria-label={`View ${business.name}`}
            className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-blue-50 to-teal-50 text-blue-700"
          >
            {business.logoUrl ? (
              <img
                src={business.logoUrl}
                alt={`${business.name} - ${business.category.name}`}
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            ) : (
              <Stethoscope className="h-9 w-9 text-teal-700" />
            )}
          </Link>

          {/* Main Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {business.isSponsored && (
                <Badge variant="warning" className="text-[11px]">
                  Sponsored
                </Badge>
              )}
              {business.isFeatured && !business.isSponsored && (
                <Badge variant="default" className="text-[11px]">
                  Featured
                </Badge>
              )}
              <Badge variant="teal">{business.category.name}</Badge>
              {business.isVerified && (
                <Badge variant="success">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </Badge>
              )}
              {business.distanceKm !== null && business.distanceKm !== undefined && (
                <Badge variant="outline">{business.distanceKm} km away</Badge>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
              <Link
                href={`/business/${business.slug}`}
                className="text-lg font-bold text-[#28328C] hover:text-[#14BEF0] transition-colors"
              >
                {business.name}
              </Link>

              <div className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-bold text-white">
                <span>{business.averageRating > 0 ? business.averageRating.toFixed(1) : "New"}</span>
                <Star className="h-3.5 w-3.5 fill-current" />
                <span className="font-normal opacity-90">({business.totalReviews})</span>
              </div>
            </div>

            <p className="mt-1.5 flex items-start gap-1.5 text-sm text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-700 hover:underline"
              >
                {business.addressLine1}, {business.location.locality}, {business.location.city} -{" "}
                {business.location.pinCode}
              </a>
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  business.openStatus.isOpen ? "text-emerald-700" : "text-slate-600"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {business.openStatus.label}
              </span>

              {(business.consultationFeeMin !== null || business.consultationFeeMax !== null) && (
                <span className="font-medium text-slate-700">
                  Consultation:{" "}
                  {business.consultationFeeMin === 0
                    ? "Free / Medicine MRP"
                    : `${formatINR(business.consultationFeeMin)}${
                        business.consultationFeeMax &&
                        business.consultationFeeMax !== business.consultationFeeMin
                          ? ` - ${formatINR(business.consultationFeeMax)}`
                          : ""
                      }`}
                </span>
              )}
            </div>

            <p className="mt-2 line-clamp-2 text-xs text-slate-500">
              {business.description}
            </p>

            {/* Justdial-style Action Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={`tel:${business.phone}`}
                onClick={handleCallClick}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0369A1] px-3.5 text-xs font-semibold text-white hover:bg-[#075985] transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                {showPhone ? business.phone : "Call Now"}
              </a>

              <Button
                type="button"
                size="sm"
                variant="teal"
                onClick={handleWhatsAppClick}
                className="h-9 text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setModalType("APPOINTMENT");
                  setEnquiryOpen(true);
                }}
                className="h-9 border-teal-300 text-xs text-teal-800 hover:bg-teal-50"
              >
                <Calendar className="h-3.5 w-3.5" />
                Book Appointment
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setModalType("ENQUIRY");
                  setEnquiryOpen(true);
                }}
                className="h-9 border-blue-200 text-xs text-blue-800 hover:bg-blue-50"
              >
                <Send className="h-3.5 w-3.5" />
                Send Enquiry
              </Button>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Navigation className="h-3.5 w-3.5 text-teal-600" />
                Directions
              </a>

              <Link
                href={`/business/${business.slug}`}
                className="ml-auto inline-flex h-9 items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
              >
                View Details
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <EnquiryModal
        businessId={business.id}
        businessName={business.name}
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        defaultType={modalType}
      />
    </>
  );
}
