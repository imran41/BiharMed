"use client";

import { useState } from "react";
import { Phone, MessageCircle, Star, Flag, Send, CheckCircle2, AlertCircle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SlotPicker } from "./slot-picker";
import {
  DpdpConsentBlock,
  DpdpConsentState,
} from "@/components/compliance/dpdp-consent-block";
import { EnquiryModal } from "./enquiry-modal";

export function DoctorBookButton({
  businessId,
  businessName,
  doctorName,
}: {
  businessId: string;
  businessName: string;
  doctorName: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="teal"
        onClick={() => setOpen(true)}
        className="mt-3 w-full text-xs"
      >
        <Calendar className="h-3.5 w-3.5" />
        Book Appointment
      </Button>
      <EnquiryModal
        businessId={businessId}
        businessName={businessName}
        doctorName={doctorName}
        defaultType="APPOINTMENT"
        isOpen={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export function ProfileActionButtons({
  businessId,
  businessName,
  phone,
  whatsappNumber,
}: {
  businessId: string;
  businessName: string;
  phone: string;
  whatsappNumber: string | null;
}) {
  const [revealed, setRevealed] = useState(false);

  async function track(action: "CALL_BUTTON_CLICK" | "WHATSAPP_BUTTON_CLICK") {
    try {
      await fetch("/api/enquiries/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, action }),
      });
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex flex-wrap gap-2.5">
      <a
        href={`tel:${phone}`}
        onClick={() => {
          setRevealed(true);
          track("CALL_BUTTON_CLICK");
        }}
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 shadow-sm"
      >
        <Phone className="h-4 w-4" />
        {revealed ? phone : "Call Now"}
      </a>

      <button
        type="button"
        onClick={() => {
          track("WHATSAPP_BUTTON_CLICK");
          const num = (whatsappNumber || phone).replace(/[^0-9]/g, "");
          const text = encodeURIComponent(
            `Hello ${businessName}, I found your profile on BiharMed and would like to enquire.`
          );
          window.open(`https://wa.me/${num}?text=${text}`, "_blank", "noopener,noreferrer");
        }}
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-700 shadow-sm cursor-pointer"
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp
      </button>
    </div>
  );
}

export function ProfileEnquiryForm({
  businessId,
  businessName,
}: {
  businessId: string;
  businessName: string;
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [enquiryType, setEnquiryType] = useState<"ENQUIRY" | "CALLBACK" | "APPOINTMENT">("ENQUIRY");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [clinicWhatsapp, setClinicWhatsapp] = useState("");
  const [error, setError] = useState("");
  const [consents, setConsents] = useState<DpdpConsentState>({
    bookingConsent: false,
    remindersConsent: false,
    marketingConsent: false,
    isMinor: false,
    guardianName: "",
    language: "en",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (enquiryType === "APPOINTMENT") {
      if (!customerEmail.trim()) {
        setError("Email address is required to book an appointment.");
        return;
      }
      if (!selectedDate || !selectedSlot) {
        setError("Please select a date and an appointment slot.");
        return;
      }
    }
    if (!consents.bookingConsent) {
      setError("Please accept the required booking consent.");
      return;
    }
    if (consents.isMinor && !consents.guardianName.trim()) {
      setError("Parent / legal guardian name is required for patients under 18.");
      return;
    }
    setLoading(true);
    try {
      const preferredDate =
        enquiryType === "APPOINTMENT" && selectedDate && selectedSlot
          ? `${selectedDate}T${selectedSlot}:00+05:30`
          : undefined;
      const finalMessage =
        enquiryType === "APPOINTMENT" && selectedSlot
          ? `[Slot: ${selectedDate} ${selectedSlot}] ${message || "Appointment booking"}`
          : message || "General enquiry";

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          customerName,
          customerPhone,
          customerEmail,
          enquiryType,
          message: finalMessage,
          preferredDate,
          consents,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Failed to send enquiry");
      else {
        setBookingId(data.enquiryId || "");
        setClinicWhatsapp(data.businessWhatsapp || "");
        setSent(true);
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-bold text-slate-900">Enquire with {businessName}</h3>
      <p className="mt-1 text-xs text-slate-500">
        Get consultation details, test pricing, or request a callback.
      </p>

      {sent ? (
        <div className="mt-4 rounded-xl bg-teal-50 p-4 text-center text-teal-800 space-y-2">
          <CheckCircle2 className="mx-auto h-8 w-8 text-teal-600" />
          <p className="text-sm font-semibold">
            {enquiryType === "APPOINTMENT" ? "Appointment Booked!" : "Enquiry Submitted!"}
          </p>
          <p className="text-xs">The healthcare provider will contact you shortly.</p>
          {enquiryType === "APPOINTMENT" && selectedSlot && (
            <div className="pt-1">
              <a
                href={`https://wa.me/${clinicWhatsapp ? clinicWhatsapp.replace(/[^0-9]/g, "") : ""}?text=${encodeURIComponent(
                  `*BiharMed Appointment Confirmation*\nClinic/Doctor: ${businessName}\nPatient: ${customerName}\nPhone: ${customerPhone}\nDate: ${selectedDate}\nTime Slot: ${selectedSlot}\nBooking ID: ${bookingId}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Share Appointment on WhatsApp
              </a>
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => {
              setSent(false);
              setMessage("");
            }}
          >
            Send Another
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-3 gap-1.5">
            {(["ENQUIRY", "CALLBACK", "APPOINTMENT"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setEnquiryType(t)}
                className={`rounded-lg border py-1.5 text-[11px] font-semibold cursor-pointer ${
                  enquiryType === t
                    ? "border-blue-700 bg-blue-50 text-blue-800"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                {t === "ENQUIRY" ? "Enquiry" : t === "CALLBACK" ? "Callback" : "Appointment"}
              </button>
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-1.5 rounded-lg bg-red-50 p-2 text-xs text-red-700">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Input
            required
            placeholder="Your Full Name *"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <Input
            required
            placeholder="Phone Number *"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
          />
          <Input
            type="email"
            required={enquiryType === "APPOINTMENT"}
            placeholder={
              enquiryType === "APPOINTMENT"
                ? "Email (required for confirmation) *"
                : "Email (optional)"
            }
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
          {enquiryType === "APPOINTMENT" && (
            <SlotPicker
              businessId={businessId}
              selectedDate={selectedDate}
              selectedSlot={selectedSlot}
              onDateChange={setSelectedDate}
              onSlotChange={setSelectedSlot}
            />
          )}
          <textarea
            rows={2}
            placeholder="Reason (optional — do not enter detailed medical information or Aadhaar)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
          <DpdpConsentBlock value={consents} onChange={setConsents} mode="booking" />
          <Button type="submit" variant="teal" className="w-full" disabled={loading}>
            <Send className="h-4 w-4" />
            {loading
              ? "Submitting..."
              : enquiryType === "APPOINTMENT"
              ? "Book Appointment"
              : "Send Enquiry"}
          </Button>
        </form>
      )}
    </div>
  );
}

interface ReviewItem {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedInteraction: boolean;
  createdAt: string;
  user: { name: string };
  response: { responseText: string; createdAt: string } | null;
}

export function ReviewsSection({
  businessId,
  initialReviews,
  isLoggedIn,
}: {
  businessId: string;
  initialReviews: ReviewItem[];
  isLoggedIn: boolean;
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, rating, title, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit review");
      } else {
        setSuccessMsg("Thank you! Your review has been published.");
        setTitle("");
        setComment("");
        setReviews((prev) => [
          {
            id: data.review.id,
            rating: data.review.rating,
            title: data.review.title,
            comment: data.review.comment,
            isVerifiedInteraction: data.review.isVerifiedInteraction,
            createdAt: new Date().toISOString(),
            user: { name: "You" },
            response: null,
          },
          ...prev,
        ]);
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReport(reviewId: string) {
    const reason = window.prompt("Why are you reporting this review? (e.g. spam, abusive)");
    if (!reason || reason.trim().length < 5) return;
    const res = await fetch("/api/reviews/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, reason }),
    });
    if (res.ok) {
      alert("Review reported to moderators.");
    }
  }

  return (
    <div className="space-y-6">
      {isLoggedIn ? (
        <form
          onSubmit={handleSubmitReview}
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
        >
          <h4 className="text-sm font-bold text-slate-900">Write a Review</h4>
          {error && <p className="text-xs text-red-600">{error}</p>}
          {successMsg && <p className="text-xs text-emerald-700">{successMsg}</p>}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600">Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="cursor-pointer"
              >
                <Star
                  className={`h-5 w-5 ${
                    star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                  }`}
                />
              </button>
            ))}
          </div>
          <Input
            placeholder="Review headline (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            required
            minLength={10}
            rows={3}
            placeholder="Share your experience..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? "Submitting..." : "Post Review"}
          </Button>
        </form>
      ) : (
        <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          Please <a href="/login" className="font-semibold text-blue-700 underline">sign in</a> to write a review.
        </p>
      )}

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500">No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-900">{r.user.name}</span>
                  {r.isVerifiedInteraction && (
                    <Badge variant="success" className="text-[10px]">
                      Verified Interaction
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                    {r.rating} <Star className="h-3 w-3 fill-current" />
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReport(r.id)}
                    title="Report review"
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Flag className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {r.title && <p className="mt-1.5 text-sm font-semibold text-slate-800">{r.title}</p>}
              <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
              {r.response && (
                <div className="mt-3 rounded-lg border-l-4 border-teal-600 bg-teal-50/60 p-3 text-xs text-slate-700">
                  <p className="font-semibold text-teal-900">Response from Business</p>
                  <p className="mt-1">{r.response.responseText}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
