"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Phone, Clock, XCircle, RefreshCw, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SlotPicker } from "./slot-picker";

interface PatientAppointment {
  id: string;
  enquiryType: string;
  message: string;
  preferredDate: string | null;
  status: string;
  createdAt: string;
  business: {
    id: string;
    name: string;
    slug: string;
    phone: string;
    addressLine1: string;
    location: { city: string; locality: string };
  };
}

export function MyAppointmentsClient() {
  const [items, setItems] = useState<PatientAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "APPOINTMENT" | "ENQUIRY">("ALL");
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [newSlot, setNewSlot] = useState("");
  const [toast, setToast] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/my-appointments");
      if (res.ok) {
        const data = await res.json();
        setItems(data.appointments || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function handleCancel(id: string) {
    if (!window.confirm("Cancel this appointment?")) return;
    const res = await fetch(`/api/my-appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CANCEL" }),
    });
    if (res.ok) {
      notify("Appointment cancelled.");
      load();
    }
  }

  async function handleReschedule(id: string) {
    if (!newDate || !newSlot) {
      notify("Please select a new date and 5-minute slot.");
      return;
    }
    const res = await fetch(`/api/my-appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "RESCHEDULE",
        preferredDate: `${newDate}T${newSlot}:00+05:30`,
        slotLabel: `${newDate} ${newSlot}`,
      }),
    });
    if (res.ok) {
      setRescheduleId(null);
      setNewSlot("");
      notify(`Rescheduled to ${newDate} at ${newSlot}!`);
      load();
    }
  }

  const filtered = items.filter((i) => filter === "ALL" || i.enquiryType === filter);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#28328C]">My Appointments &amp; Enquiries</h1>
          <p className="text-sm text-slate-600">
            Track your booked 5-minute doctor slots, enquiries, and callbacks.
          </p>
        </div>
        <Link href="/search?businessType=DOCTOR">
          <Button size="sm">Book New Appointment</Button>
        </Link>
      </div>

      {toast && (
        <div className="rounded-xl border border-[#14BEF0] bg-white px-4 py-3 text-sm font-medium text-[#28328C]">
          {toast}
        </div>
      )}

      <div className="flex gap-2">
        {(["ALL", "APPOINTMENT", "ENQUIRY"] as const).map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            onClick={() => setFilter(f)}
          >
            {f === "ALL" ? `All (${items.length})` : f === "APPOINTMENT" ? "Appointments" : "Enquiries"}
          </Button>
        ))}
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-500">Loading your appointments...</p>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <Calendar className="mx-auto h-10 w-10 text-slate-300" />
            <p className="text-sm font-medium text-slate-700">No appointments or enquiries found.</p>
            <Link href="/search?businessType=DOCTOR" className="inline-block">
              <Button size="sm">Find Doctors in Bihar</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <Card key={item.id}>
              <CardContent className="pt-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={item.enquiryType === "APPOINTMENT" ? "teal" : "default"}>
                        {item.enquiryType}
                      </Badge>
                      <Badge
                        variant={
                          item.status === "CONVERTED"
                            ? "success"
                            : item.status === "CLOSED" || item.status === "SPAM"
                            ? "destructive"
                            : "warning"
                        }
                      >
                        {item.status}
                      </Badge>
                      {item.preferredDate && (
                        <Badge variant="success">
                          <Clock className="h-3 w-3" />
                          {new Date(item.preferredDate).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </Badge>
                      )}
                    </div>

                    <Link
                      href={`/business/${item.business.slug}`}
                      className="mt-2 block text-lg font-bold text-[#28328C] hover:text-[#14BEF0]"
                    >
                      {item.business.name}
                    </Link>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-1">
                      <MapPin className="h-3.5 w-3.5 text-[#14BEF0]" />
                      {item.business.addressLine1}, {item.business.location.locality}, {item.business.location.city}
                    </p>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                      <Phone className="h-3.5 w-3.5 text-[#14BEF0]" />
                      {item.business.phone}
                    </p>
                  </div>

                  {item.status !== "CLOSED" && item.status !== "SPAM" && (
                    <div className="flex flex-wrap gap-2">
                      {item.enquiryType === "APPOINTMENT" && (
                        <>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `*BiharMed Appointment Details*\nClinic/Doctor: ${item.business.name}\nAddress: ${item.business.addressLine1}, ${item.business.location.locality}, ${item.business.location.city}\nPhone: ${item.business.phone}${
                                item.preferredDate
                                  ? `\nSlot: ${new Date(item.preferredDate).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} (5-min)`
                                  : ""
                              }\nStatus: ${item.status}\nBooking ID: ${item.id}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Share on WhatsApp
                          </a>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setRescheduleId(rescheduleId === item.id ? null : item.id)
                            }
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Reschedule
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleCancel(item.id)}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>

                <p className="rounded-lg bg-[#F5F7FA] p-3 text-xs text-slate-700">
                  {item.message}
                </p>

                {rescheduleId === item.id && (
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <SlotPicker
                      businessId={item.business.id}
                      selectedDate={newDate}
                      selectedSlot={newSlot}
                      onDateChange={setNewDate}
                      onSlotChange={setNewSlot}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleReschedule(item.id)}>
                        Confirm New 5-Min Slot
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setRescheduleId(null)}
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
