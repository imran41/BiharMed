"use client";

import { useEffect, useState } from "react";
import { X, CheckCircle2, AlertCircle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SlotPicker } from "./slot-picker";
import {
  DpdpConsentBlock,
  DpdpConsentState,
} from "@/components/compliance/dpdp-consent-block";

interface EnquiryModalProps {
  businessId: string;
  businessName: string;
  isOpen: boolean;
  onClose: () => void;
  defaultType?: "ENQUIRY" | "CALLBACK" | "APPOINTMENT";
  doctorName?: string;
}

export function EnquiryModal({
  businessId,
  businessName,
  isOpen,
  onClose,
  defaultType = "ENQUIRY",
  doctorName,
}: EnquiryModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [enquiryType, setEnquiryType] = useState<"ENQUIRY" | "CALLBACK" | "APPOINTMENT">(
    defaultType
  );
  const [message, setMessage] = useState(
    doctorName ? `Appointment request with ${doctorName}` : ""
  );
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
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

  useEffect(() => {
    if (isOpen) {
      setEnquiryType(defaultType);
      setSuccess(false);
      setError("");
      if (doctorName) {
        setMessage(`Appointment request with ${doctorName}`);
      }
    }
  }, [isOpen, defaultType, doctorName]);

  if (!isOpen) return null;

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
          : message;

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
      if (!res.ok) {
        setError(data.error || "Could not send request.");
      } else {
        setBookingId(data.enquiryId || "");
        setClinicWhatsapp(data.businessWhatsapp || "");
        setSuccess(true);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {enquiryType === "APPOINTMENT" ? "Book Appointment" : `Contact ${businessName}`}
            </h3>
            <p className="text-xs text-slate-500">
              {doctorName
                ? `${doctorName} • ${businessName}`
                : "Send an enquiry, request a callback, or book an appointment slot."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {success ? (
          <div className="mt-6 text-center space-y-3 py-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-teal-600" />
            <h4 className="text-base font-semibold text-slate-900">
              {enquiryType === "APPOINTMENT" ? "Appointment Requested!" : "Enquiry Sent!"}
            </h4>
            <p className="text-sm text-slate-600">
              {enquiryType === "APPOINTMENT" && selectedSlot
                ? `Your appointment slot on ${selectedDate} at ${selectedSlot} has been submitted to ${businessName}.`
                : `${businessName} has received your request and will contact you shortly.`}
            </p>
            {enquiryType === "APPOINTMENT" && selectedSlot && (
              <div className="pt-2">
                <a
                  href={`https://wa.me/${clinicWhatsapp ? clinicWhatsapp.replace(/[^0-9]/g, "") : ""}?text=${encodeURIComponent(
                    `*BiharMed Appointment Confirmation*\nClinic/Doctor: ${businessName}${doctorName ? ` (${doctorName})` : ""}\nPatient: ${customerName}\nPhone: ${customerPhone}\nDate: ${selectedDate}\nTime Slot: ${selectedSlot}\nBooking ID: ${bookingId}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share Appointment on WhatsApp
                </a>
              </div>
            )}
            <Button onClick={onClose} className="w-full mt-2">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {(["ENQUIRY", "CALLBACK", "APPOINTMENT"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setEnquiryType(t)}
                  className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                    enquiryType === t
                      ? "border-blue-700 bg-blue-50 text-blue-800"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {t === "ENQUIRY" ? "Enquiry" : t === "CALLBACK" ? "Callback" : "Appointment"}
                </button>
              ))}
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Your Name *</label>
              <Input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full name"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Phone *</label>
                <Input
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+9198XXXXXXXX"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Email {enquiryType === "APPOINTMENT" ? "*" : ""}
                </label>
                <Input
                  type="email"
                  required={enquiryType === "APPOINTMENT"}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder={
                    enquiryType === "APPOINTMENT"
                      ? "Required for confirmation *"
                      : "optional@email.com"
                  }
                />
              </div>
            </div>

            {enquiryType === "APPOINTMENT" && (
              <SlotPicker
                businessId={businessId}
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
                onDateChange={setSelectedDate}
                onSlotChange={setSelectedSlot}
              />
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Reason / Note (Optional)
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Optional — Do not enter detailed medical information, diagnosis, or Aadhaar."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <DpdpConsentBlock value={consents} onChange={setConsents} mode="booking" />

            <Button type="submit" variant="teal" className="w-full" disabled={loading}>
              {loading
                ? "Submitting..."
                : enquiryType === "APPOINTMENT"
                ? "Confirm Appointment"
                : "Submit Request"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
