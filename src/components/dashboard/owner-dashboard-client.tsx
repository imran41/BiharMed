"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Eye,
  PhoneCall,
  MessageCircle,
  Send,
  Plus,
  Building2,
  Star,
  CreditCard,
  ShieldCheck,
  Upload,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/utils";
import { INDIA_STATES, INDIA_DISTRICTS_BY_STATE } from "@/lib/india-locations";
import {
  AppointmentScheduleModal,
  ScheduleHourItem,
} from "@/components/dashboard/appointment-schedule-modal";
import { EditProfileModal } from "@/components/dashboard/edit-profile-modal";

interface CategoryOption {
  id: string;
  name: string;
}
interface LocationOption {
  id: string;
  city: string;
  locality: string;
  pinCode: string;
}

interface OwnerBusiness {
  id: string;
  name: string;
  slug: string;
  businessType: string;
  status: string;
  flaggedPhrases?: string[] | null;
  moderationReason?: string | null;
  isVerified: boolean;
  isFeatured: boolean;
  isSponsored: boolean;
  listingTier: string;
  phone: string;
  whatsappNumber?: string | null;
  description?: string;
  addressLine1?: string;
  consultationFeeMin?: number | null;
  profileVisits: number;
  callClicks: number;
  whatsappClicks: number;
  enquiryCount: number;
  category: { name: string };
  location: { state?: string; area?: string; city: string; locality: string; pinCode: string };
  leadCredit: { balance: number } | null;
  services: { id: string; name: string; priceMin: number | null }[];
  doctors: {
    id: string;
    name: string;
    specialization: string;
    qualification?: string;
    experienceYears?: number;
    registrationNumber?: string | null;
    consultationFee?: number | null;
  }[];
  branches: { id: string; branchName: string; address: string; phone: string }[];
  images: { id: string; url: string }[];
  hours?: ScheduleHourItem[];
  blockedDates?: string[] | null;
  socialLinks?: Record<string, unknown> | null;
}

interface OwnerEnquiry {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  enquiryType: string;
  message: string;
  preferredDate: string | null;
  status: string;
  ownerNotes: string | null;
  createdAt: string;
  business: { name: string };
}

interface OwnerReview {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedInteraction: boolean;
  createdAt: string;
  business: { name: string };
  user: { name: string };
  response: { responseText: string } | null;
}

interface Plan {
  id: string;
  name: string;
  tier: string;
  billingCycle: string;
  priceInr: number;
  leadCreditsIncluded: number;
  features: string[];
}

export function OwnerDashboardClient({
  categories,
  locations,
}: {
  categories: CategoryOption[];
  locations: LocationOption[];
}) {
  const [tab, setTab] = useState<"overview" | "listings" | "enquiries" | "reviews" | "plans">("overview");
  const [businesses, setBusinesses] = useState<OwnerBusiness[]>([]);
  const [enquiries, setEnquiries] = useState<OwnerEnquiry[]>([]);
  const [reviews, setReviews] = useState<OwnerReview[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [platformConfig, setPlatformConfig] = useState<{
    premiumPlanEnabled: boolean;
    paymentGatewayEnabled: boolean;
    premiumPriceInr: number;
  }>({
    premiumPlanEnabled: false,
    paymentGatewayEnabled: false,
    premiumPriceInr: 400,
  });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Create Listing Form
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDoctorName, setNewDoctorName] = useState("");
  const [newCategoryId, setNewCategoryId] = useState(categories[0]?.id || "");
  const [newState, setNewState] = useState<string>("Bihar");
  const [newDistrict, setNewDistrict] = useState<string>("Patna");
  const [newCity, setNewCity] = useState<string>("");
  const [newLocality, setNewLocality] = useState("");
  const [newPinCode, setNewPinCode] = useState("");
  const [newType, setNewType] = useState("CLINIC");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newMapsUrl, setNewMapsUrl] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newFeeMin, setNewFeeMin] = useState("500");

  // Selected business for adding service / doctor / verification / payment
  const [selectedBizId, setSelectedBizId] = useState("");
  const [scheduleBiz, setScheduleBiz] = useState<OwnerBusiness | null>(null);
  const [editProfileBiz, setEditProfileBiz] = useState<OwnerBusiness | null>(null);
  const [enquiryFilter, setEnquiryFilter] = useState<"ALL" | "APPOINTMENT" | "ENQUIRY" | "CALLBACK">("ALL");
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  async function loadDashboard() {
    setLoading(true);
    try {
      const res = await fetch("/api/owner/businesses");
      if (res.ok) {
        const data = await res.json();
        setBusinesses(data.businesses || []);
        setEnquiries(data.enquiries || []);
        setReviews(data.reviews || []);
        setPlans(data.plans || []);
        if (data.platformConfig) setPlatformConfig(data.platformConfig);
        if (data.businesses?.[0]?.id && !selectedBizId) {
          setSelectedBizId(data.businesses[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  }

  async function handleCreateListing(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/owner/businesses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        doctorName: newDoctorName.trim() || undefined,
        categoryId: newCategoryId,
        manualLocation: {
          state: newState,
          district: newDistrict,
          city: newCity.trim() || newDistrict,
          locality: newLocality,
          pinCode: newPinCode,
        },
        businessType: newType,
        phone: newPhone,
        addressLine1: newAddress,
        googleMapsUrl: newMapsUrl || undefined,
        description: newDesc,
        consultationFeeMin: Number(newFeeMin || 0),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to create listing");
    } else {
      notify(
        data.contentFlagged && data.warningMessage
          ? data.warningMessage
          : "Listing submitted! Pending admin verification."
      );
      setShowCreate(false);
      setNewName("");
      setNewDoctorName("");
      setNewDesc("");
      loadDashboard();
    }
  }

  async function handleQuickAction(
    businessId: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    const res = await fetch(`/api/owner/businesses/${businessId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    if (res.ok) {
      notify(d.contentFlagged && d.warningMessage ? d.warningMessage : successMsg);
      loadDashboard();
    } else {
      notify(d.error || "Action failed");
    }
  }

  async function handleImageUpload(businessId: string, file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "listings");
    const upRes = await fetch("/api/upload", { method: "POST", body: fd });
    const upData = await upRes.json();
    if (!upRes.ok) {
      notify(upData.error || "Upload failed");
      return;
    }
    await handleQuickAction(
      businessId,
      { action: "ADD_IMAGE", url: upData.url, caption: "Clinic Photo" },
      "Photo uploaded to gallery!"
    );
  }

  async function handleEnquiryStatus(enquiryId: string, status: string) {
    const res = await fetch(`/api/owner/enquiries/${enquiryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify("Enquiry status updated");
      loadDashboard();
    }
  }

  async function handleReviewReply(reviewId: string) {
    const text = replyMap[reviewId];
    if (!text || text.trim().length < 3) return;
    const res = await fetch("/api/owner/reviews/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, responseText: text }),
    });
    if (res.ok) {
      notify("Reply published");
      loadDashboard();
    }
  }

  async function handlePurchase(
    purpose: "SUBSCRIPTION" | "LEAD_PACKAGE" | "SPONSORED_CAMPAIGN",
    planId?: string,
    leadPackageCredits?: number
  ) {
    if (!selectedBizId) {
      notify("Please create or select a business listing first.");
      return;
    }
    const orderRes = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessId: selectedBizId,
        purpose,
        planId,
        leadPackageCredits,
      }),
    });
    const orderData = await orderRes.json();
    if (!orderRes.ok) {
      notify(orderData.error || "Could not initiate payment");
      return;
    }

    if (orderData.isDevSimulation) {
      // Dev mode simulated Razorpay verification
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpayOrderId: orderData.orderId,
          razorpayPaymentId: `pay_dev_${Date.now()}`,
          razorpaySignature: `dev_sig_${Date.now()}`,
        }),
      });
      if (verifyRes.ok) {
        notify("Dev Payment verified & benefits activated!");
        loadDashboard();
      } else {
        notify("Verification failed");
      }
      return;
    }

    notify(`Razorpay Order Created: ${orderData.orderId}. Complete checkout in Razorpay modal.`);
  }

  const totalVisits = businesses.reduce((acc, b) => acc + b.profileVisits, 0);
  const totalCalls = businesses.reduce((acc, b) => acc + b.callClicks, 0);
  const totalWa = businesses.reduce((acc, b) => acc + b.whatsappClicks, 0);
  const totalEnq = businesses.reduce((acc, b) => acc + b.enquiryCount, 0);
  const totalCredits = businesses.reduce((acc, b) => acc + (b.leadCredit?.balance || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#28328C]">Doctor Dashboard</h1>
          <p className="text-sm text-slate-600">
            Manage your doctor profile, appointment slots, enquiries, and reviews.
          </p>
        </div>
        <Button variant="teal" onClick={() => { setTab("listings"); setShowCreate(true); }}>
          <Plus className="h-4 w-4" />
          Add New Listing
        </Button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900">
          <CheckCircle2 className="h-4 w-4 text-teal-600" />
          {toast}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "listings", label: `My Listings (${businesses.length})` },
            { id: "enquiries", label: `Enquiries & Leads (${enquiries.length})` },
            { id: "reviews", label: `Reviews (${reviews.length})` },
            ...(platformConfig.premiumPlanEnabled
              ? [{ id: "plans" as const, label: "Plans & Upgrades" }]
              : []),
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
              tab === t.id
                ? "bg-blue-700 text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-500">Loading your dashboard...</p>
      ) : (
        <>
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                <Card>
                  <CardContent className="pt-5">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                      <span>Profile Visits</span>
                      <Eye className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalVisits}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-5">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                      <span>Call Clicks</span>
                      <PhoneCall className="h-4 w-4 text-teal-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalCalls}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-5">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                      <span>WhatsApp Clicks</span>
                      <MessageCircle className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalWa}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-5">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                      <span>Total Enquiries</span>
                      <Send className="h-4 w-4 text-blue-700" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalEnq}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-5">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                      <span>Lead Credits</span>
                      <CreditCard className="h-4 w-4 text-amber-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalCredits}</p>
                  </CardContent>
                </Card>
              </div>
              <p className="text-xs text-slate-500">
                Note: Call Clicks track user clicks on the Call Now button separately from verified completed calls.
              </p>
            </div>
          )}

          {tab === "listings" && (
            <div className="space-y-6">
              {showCreate && (
                <Card className="border-teal-300">
                  <CardHeader>
                    <CardTitle className="text-base">Register New Healthcare Business</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateListing} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Doctor Name (e.g. Dr. R.K. Sinha)"
                        value={newDoctorName}
                        onChange={(e) => setNewDoctorName(e.target.value)}
                      />
                      <Input
                        required
                        placeholder="Clinic / Hospital / Health Center Name *"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                      />
                      <select value={newType} onChange={(e) => setNewType(e.target.value)} className="h-10 rounded-lg border border-slate-300 px-3 text-sm">
                        <option value="CLINIC">Clinic</option>
                        <option value="DOCTOR">Individual Doctor</option>
                        <option value="HOSPITAL">Hospital</option>
                        <option value="DIAGNOSTIC_CENTRE">Diagnostic Centre</option>
                        <option value="PATHOLOGY_LAB">Pathology Lab</option>
                        <option value="PHARMACY">Pharmacy</option>
                        <option value="PHYSIOTHERAPY">Physiotherapy Centre</option>
                        <option value="VETERINARY">Veterinary Clinic</option>
                      </select>
                      <select value={newCategoryId} onChange={(e) => setNewCategoryId(e.target.value)} className="h-10 rounded-lg border border-slate-300 px-3 text-sm">
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <select
                        required
                        value={newState}
                        onChange={(e) => {
                          const nextState = e.target.value;
                          setNewState(nextState);
                          setNewDistrict(INDIA_DISTRICTS_BY_STATE[nextState]?.[0] || "");
                        }}
                        className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                      >
                        {INDIA_STATES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                      {INDIA_DISTRICTS_BY_STATE[newState]?.length ? (
                        <select
                          required
                          value={newDistrict}
                          onChange={(e) => setNewDistrict(e.target.value)}
                          className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                        >
                          <option value="">Select District *</option>
                          {INDIA_DISTRICTS_BY_STATE[newState].map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      ) : (
                        <Input required placeholder="District *" value={newDistrict} onChange={(e) => setNewDistrict(e.target.value)} />
                      )}
                      <Input required placeholder="City / Town *" value={newCity} onChange={(e) => setNewCity(e.target.value)} />
                      <Input required placeholder="Area / Locality *" value={newLocality} onChange={(e) => setNewLocality(e.target.value)} />
                      <Input required placeholder="PIN Code (e.g. 800001) *" value={newPinCode} onChange={(e) => setNewPinCode(e.target.value)} />
                      <Input required placeholder="Phone Number *" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
                      <Input type="number" placeholder="Min Consultation Fee (INR)" value={newFeeMin} onChange={(e) => setNewFeeMin(e.target.value)} />
                      <Input required className="sm:col-span-2" placeholder="Full Street Address *" value={newAddress} onChange={(e) => setNewAddress(e.target.value)} />
                      <Input className="sm:col-span-2" placeholder="Google Maps Link or Lat, Lng (e.g. https://maps.google.com/?q=22.528,88.3659)" value={newMapsUrl} onChange={(e) => setNewMapsUrl(e.target.value)} />
                      <textarea required minLength={20} rows={3} className="sm:col-span-2 rounded-lg border border-slate-300 p-3 text-sm" placeholder="Describe your healthcare services, doctors, and facilities (min 20 chars) *" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                      <div className="sm:col-span-2 flex gap-2">
                        <Button type="submit" variant="teal">Submit for Approval</Button>
                        <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-4">
                {businesses.map((b) => (
                  <Card key={b.id}>
                    <CardContent className="pt-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={b.status === "APPROVED" ? "success" : b.status === "PENDING" || b.status === "NEEDS_REVIEW" ? "warning" : "destructive"}>
                              {b.status}
                            </Badge>
                            <Badge variant="teal">{b.category.name}</Badge>
                            {platformConfig.premiumPlanEnabled && (
                              <Badge variant="outline">{b.listingTier} Tier</Badge>
                            )}
                            {b.isVerified && <Badge variant="success"><ShieldCheck className="h-3 w-3" /> Verified</Badge>}
                          </div>
                          <h3 className="mt-2 text-lg font-bold text-slate-900">{b.name}</h3>
                          <p className="text-xs text-slate-500">{b.location.locality}, {b.location.city} • {b.phone}</p>
                          {b.status === "NEEDS_REVIEW" && (
                            <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
                              <p className="font-semibold">Needs Moderation Review</p>
                              <p className="mt-0.5">
                                {b.moderationReason || "Your listing was flagged by our automated content policy check."}
                                {Array.isArray(b.flaggedPhrases) && b.flaggedPhrases.length > 0 && (
                                  <> Flagged phrase(s): <strong>{b.flaggedPhrases.join(", ")}</strong>.</>
                                )}
                              </p>
                              <Link href="/content-policy" className="mt-1 inline-block font-semibold underline">
                                View Listing Content Policy
                              </Link>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {b.status === "APPROVED" && (
                            <Link href={`/business/${b.slug}`}>
                              <Button size="sm" variant="outline">View Public Profile</Button>
                            </Link>
                          )}
                          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50">
                            <Upload className="h-3.5 w-3.5" />
                            Upload Photo
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleImageUpload(b.id, file);
                              }}
                            />
                          </label>
                          {!b.isVerified && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const docNum = window.prompt("Enter Medical Registration / Clinical License Number:");
                                if (docNum) {
                                  handleQuickAction(
                                    b.id,
                                    { action: "SUBMIT_VERIFICATION", documentType: "Medical / Clinic License", documentNumber: docNum },
                                    "Verification request submitted to Admin!"
                                  );
                                }
                              }}
                            >
                              Request Verification
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-xs sm:grid-cols-3">
                        <div>
                          <p className="font-semibold text-slate-700">Services ({b.services.length})</p>
                          <button
                            type="button"
                            onClick={() => {
                              const name = window.prompt("Service name (e.g. ECG Test):");
                              const price = window.prompt("Fee in INR (e.g. 500):");
                              if (name) {
                                handleQuickAction(b.id, { action: "ADD_SERVICE", name, priceMin: Number(price || 0) }, "Service added!");
                              }
                            }}
                            className="mt-1 text-blue-700 font-medium hover:underline cursor-pointer"
                          >
                            + Add Service
                          </button>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-700">Doctors ({b.doctors.length})</p>
                          {b.doctors.length > 0 && (
                            <ul className="mt-1 space-y-1">
                              {b.doctors.map((d) => (
                                <li key={d.id} className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
                                  <span>
                                    <strong className="text-slate-800">{d.name}</strong>
                                    {d.qualification ? ` (${d.qualification})` : ""} • {d.experienceYears ?? 0} yrs exp.
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const name = window.prompt("Doctor Name:", d.name);
                                      if (!name) return;
                                      const spec = window.prompt("Specialization:", d.specialization);
                                      if (!spec) return;
                                      const qual = window.prompt(
                                        "Qualification (e.g. MBBS, BDS, MD):",
                                        d.qualification || "MBBS"
                                      );
                                      if (!qual) return;
                                      const expStr = window.prompt(
                                        "Experience (Years):",
                                        String(d.experienceYears ?? 0)
                                      );
                                      if (expStr === null) return;
                                      const regNo = window.prompt(
                                        "Registration Number (optional):",
                                        d.registrationNumber || ""
                                      );
                                      const feeStr = window.prompt(
                                        "Consultation Fee (₹, optional):",
                                        d.consultationFee != null ? String(d.consultationFee) : ""
                                      );
                                      handleQuickAction(
                                        b.id,
                                        {
                                          action: "UPDATE_DOCTOR",
                                          doctorId: d.id,
                                          name,
                                          specialization: spec,
                                          qualification: qual,
                                          experienceYears: Number(expStr || 0),
                                          registrationNumber: regNo || "",
                                          consultationFee: feeStr ? Number(feeStr) : null,
                                        },
                                        "Doctor updated!"
                                      );
                                    }}
                                    className="text-blue-700 font-medium hover:underline cursor-pointer shrink-0"
                                  >
                                    Edit
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const name = window.prompt("Doctor Name:");
                              const spec = window.prompt("Specialization:");
                              const qual = window.prompt("Qualification (e.g. MBBS, BDS, MD):");
                              const expStr = window.prompt("Experience (Years):", "0");
                              const feeStr = window.prompt("Consultation Fee (₹, optional):", "");
                              if (name && spec && qual) {
                                handleQuickAction(
                                  b.id,
                                  {
                                    action: "ADD_DOCTOR",
                                    name,
                                    specialization: spec,
                                    qualification: qual,
                                    experienceYears: Number(expStr || 0),
                                    consultationFee: feeStr ? Number(feeStr) : null,
                                  },
                                  "Doctor added!"
                                );
                              }
                            }}
                            className="mt-1 text-blue-700 font-medium hover:underline cursor-pointer"
                          >
                            + Add Doctor
                          </button>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-700">Branches ({b.branches.length}) • Photos ({b.images.length})</p>
                          <div className="mt-1 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                const branchName = window.prompt("Branch Name:");
                                const address = window.prompt("Branch Address:");
                                const phone = window.prompt("Branch Phone:");
                                if (branchName && address && phone && locations[0]) {
                                  handleQuickAction(b.id, { action: "ADD_BRANCH", branchName, address, phone, locationId: locations[0].id }, "Branch added!");
                                }
                              }}
                              className="text-blue-700 font-medium hover:underline cursor-pointer"
                            >
                              + Add Branch
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditProfileBiz(b)}
                              className="text-[#28328C] font-semibold hover:underline cursor-pointer"
                            >
                              Edit Profile &amp; Address
                            </button>
                            <button
                              type="button"
                              onClick={() => setScheduleBiz(b)}
                              className="text-teal-700 font-semibold hover:underline cursor-pointer"
                            >
                              Set Appointment Days, Dates &amp; Times (
                              {Array.isArray(b.blockedDates) ? b.blockedDates.length : 0} closed dates)
                            </button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {scheduleBiz && (
                <AppointmentScheduleModal
                  businessId={scheduleBiz.id}
                  businessName={scheduleBiz.name}
                  initialHours={scheduleBiz.hours}
                  initialBlockedDates={scheduleBiz.blockedDates}
                  initialSlotDuration={
                    scheduleBiz.socialLinks?.slotDurationMinutes
                      ? Number(scheduleBiz.socialLinks.slotDurationMinutes)
                      : 15
                  }
                  onClose={() => setScheduleBiz(null)}
                  onSaved={(msg) => {
                    notify(msg);
                    loadDashboard();
                  }}
                />
              )}

              {editProfileBiz && (
                <EditProfileModal
                  business={editProfileBiz}
                  onClose={() => setEditProfileBiz(null)}
                  onSaved={(msg) => {
                    notify(msg);
                    loadDashboard();
                  }}
                />
              )}
            </div>
          )}

          {tab === "enquiries" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(["ALL", "APPOINTMENT", "ENQUIRY", "CALLBACK"] as const).map((f) => (
                  <Button
                    key={f}
                    size="sm"
                    variant={enquiryFilter === f ? "default" : "outline"}
                    onClick={() => setEnquiryFilter(f)}
                  >
                    {f === "ALL"
                      ? `All (${enquiries.length})`
                      : f === "APPOINTMENT"
                      ? `Appointments (${enquiries.filter((e) => e.enquiryType === "APPOINTMENT").length})`
                      : f === "ENQUIRY"
                      ? "Enquiries"
                      : "Callbacks"}
                  </Button>
                ))}
              </div>

              {enquiries.filter((e) => enquiryFilter === "ALL" || e.enquiryType === enquiryFilter).length === 0 ? (
                <p className="text-sm text-slate-500">No enquiries or appointments yet.</p>
              ) : (
                enquiries
                  .filter((e) => enquiryFilter === "ALL" || e.enquiryType === enquiryFilter)
                  .map((enq) => (
                  <Card key={enq.id}>
                    <CardContent className="pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={enq.enquiryType === "APPOINTMENT" ? "teal" : "default"}>
                            {enq.enquiryType}
                          </Badge>
                          {enq.preferredDate && (
                            <Badge variant="success">
                              Slot: {new Date(enq.preferredDate).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}
                            </Badge>
                          )}
                          <span className="text-xs font-semibold text-slate-700">{enq.business.name}</span>
                        </div>
                        <p className="mt-1 font-bold text-slate-900">
                          {enq.customerName} • <span className="text-[#14BEF0]">{enq.customerPhone}</span>
                        </p>
                        <p className="mt-1 text-sm text-slate-600">{enq.message}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={enq.status}
                          onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold"
                        >
                          <option value="NEW">NEW</option>
                          <option value="CONTACTED">CONTACTED</option>
                          <option value="CONVERTED">CONVERTED</option>
                          <option value="CLOSED">CLOSED</option>
                          <option value="SPAM">SPAM</option>
                        </select>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {tab === "reviews" && (
            <div className="space-y-4">
              {reviews.map((r) => (
                <Card key={r.id}>
                  <CardContent className="pt-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-sm text-slate-900">{r.user.name}</span>
                        <span className="ml-2 text-xs text-slate-500">on {r.business.name}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                        {r.rating} <Star className="h-3 w-3 fill-current" />
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{r.comment}</p>
                    {r.response ? (
                      <div className="rounded-lg bg-teal-50 p-3 text-xs text-teal-900">
                        <strong>Your Reply:</strong> {r.response.responseText}
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Write a professional reply..."
                          value={replyMap[r.id] || ""}
                          onChange={(e) => setReplyMap({ ...replyMap, [r.id]: e.target.value })}
                        />
                        <Button size="sm" onClick={() => handleReviewReply(r.id)}>Reply</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {tab === "plans" && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-blue-700" />
                <span className="text-sm font-semibold text-slate-700">Apply plan to listing:</span>
                <select
                  value={selectedBizId}
                  onChange={(e) => setSelectedBizId(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>{b.name} ({b.listingTier})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                {plans.map((plan) => (
                  <Card key={plan.id} className={plan.tier === "SPONSORED" ? "border-amber-400 shadow-md" : ""}>
                    <CardHeader>
                      <Badge variant={plan.tier === "SPONSORED" ? "warning" : plan.tier === "PREMIUM" ? "teal" : "outline"} className="w-fit">
                        {plan.tier} • {plan.billingCycle}
                      </Badge>
                      <CardTitle className="mt-2">{plan.name}</CardTitle>
                      <p className="text-2xl font-extrabold text-slate-900">
                        {formatINR(plan.priceInr)}
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        {(Array.isArray(plan.features) ? plan.features : []).map((f, i) => (
                          <li key={i}>• {String(f)}</li>
                        ))}
                      </ul>
                      {plan.priceInr > 0 && platformConfig.paymentGatewayEnabled && (
                        <Button
                          className="w-full"
                          variant={plan.tier === "SPONSORED" ? "default" : "teal"}
                          onClick={() => handlePurchase("SUBSCRIPTION", plan.id)}
                        >
                          Upgrade via Razorpay
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {platformConfig.paymentGatewayEnabled && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Buy Lead Credit Package</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">25 Enquiry Credits</p>
                        <p className="text-xs text-slate-500">₹1,000 one-time pack</p>
                      </div>
                      <Button variant="outline" onClick={() => handlePurchase("LEAD_PACKAGE", undefined, 25)}>
                        Buy Pack
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">30-Day Sponsored Search Boost</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">Sponsored Top Placement</p>
                        <p className="text-xs text-slate-500">₹2,999 for 30 days (clearly labeled Sponsored)</p>
                      </div>
                      <Button variant="default" onClick={() => handlePurchase("SPONSORED_CAMPAIGN")}>
                        Promote Now
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
