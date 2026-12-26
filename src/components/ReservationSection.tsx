"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, Clock, MessageCircle, Users } from "lucide-react";
import { buildWhatsAppUrl } from "@/config/cafe";
import { submitReservation } from "@/lib/cafe-service";
import { MagneticButton } from "./MagneticButton";

const TIME_SLOTS = [
  "09:30 AM",
  "11:00 AM",
  "12:30 PM",
  "02:00 PM",
  "04:30 PM",
  "06:30 PM",
  "08:00 PM",
  "09:30 PM",
];

export function ReservationSection() {
  const today = new Date().toISOString().split("T")[0];
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [reservationDate, setReservationDate] = useState(today);
  const [preferredTime, setPreferredTime] = useState("06:30 PM");
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedState, setSubmittedState] = useState<{
    name: string;
    date: string;
    time: string;
    guests: number;
    mode: "supabase" | "demo";
  } | null>(null);

  const validate = (): string | null => {
    if (customerName.trim().length < 2) {
      return "Please enter your full name.";
    }
    const digits = phone.replace(/[^\d]/g, "");
    if (digits.length < 10 || digits.length > 15) {
      return "Please enter a valid 10-digit phone number.";
    }
    if (!reservationDate) {
      return "Please select a reservation date.";
    }
    if (!preferredTime) {
      return "Please choose a preferred time.";
    }
    if (guests < 1 || guests > 20) {
      return "Guest count must be between 1 and 20.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const result = await submitReservation({
        customerName: customerName.trim(),
        phone: phone.trim(),
        reservationDate,
        preferredTime,
        guests,
        specialRequests: specialRequests.trim() || undefined,
        source: "web",
      });
      setSubmittedState({
        name: result.reservation.customerName,
        date: result.reservation.reservationDate,
        time: result.reservation.preferredTime,
        guests: result.reservation.guests,
        mode: result.mode,
      });
      setCustomerName("");
      setPhone("");
      setSpecialRequests("");
    } catch {
      setError("We could not record your request right now. Please try via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsAppReservationMessage = `Hello Bella Cafe, Gomti Nagar! I would like to request a table for ${guests} ${
    guests === 1 ? "guest" : "guests"
  } on ${reservationDate} at ${preferredTime}.${
    customerName ? ` Name: ${customerName}.` : ""
  }${specialRequests ? ` Note: ${specialRequests}` : ""}`;

  return (
    <section id="reserve" className="py-24 sm:py-32 bg-ivory text-espresso border-t border-hairline">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-terracotta font-semibold">
              Table Requests
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] font-normal">
              Reserve Your Table
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-espresso-muted max-w-md">
              Request a table for quiet morning coffee, weekend brunch, or evening
              conversations in Gomti Nagar. All requests are reviewed by our host team
              before confirmation.
            </p>

            <div className="pt-6 border-t border-hairline space-y-4">
              <p className="text-xs uppercase tracking-[0.2em] text-espresso-muted">
                Prefer direct messaging?
              </p>
              <a
                href={buildWhatsAppUrl(whatsAppReservationMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 rounded-full border border-espresso px-6 py-3.5 text-xs uppercase tracking-[0.18em] font-medium text-espresso hover:bg-espresso hover:text-ivory transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Request via WhatsApp
              </a>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 rounded-2xl bg-ivory-deep/60 border border-hairline p-8 sm:p-12">
            {submittedState ? (
              <div className="space-y-6 py-6">
                <div className="flex items-center gap-3 text-olive">
                  <CheckCircle2 className="w-6 h-6" />
                  <span className="text-xs uppercase tracking-[0.24em] font-semibold">
                    Request Received — Pending Confirmation
                  </span>
                </div>

                <h3 className="font-serif text-3xl text-espresso">
                  Thank you, {submittedState.name}.
                </h3>

                <p className="text-sm sm:text-base text-espresso-muted leading-relaxed">
                  Your request for <strong>{submittedState.guests}</strong>{" "}
                  {submittedState.guests === 1 ? "guest" : "guests"} on{" "}
                  <strong>{submittedState.date}</strong> at{" "}
                  <strong>{submittedState.time}</strong> has been logged as{" "}
                  <span className="underline underline-offset-4">pending</span>. Your
                  table is confirmed only once our cafe team accepts the request and
                  reaches out to you.
                </p>

                {submittedState.mode === "demo" && (
                  <p className="text-xs text-espresso-muted rounded-xl bg-ivory px-4 py-3 border border-hairline">
                    Your request has been saved locally. You may also follow up directly via WhatsApp for immediate assistance.
                  </p>
                )}

                <div className="pt-4 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => setSubmittedState(null)}
                    className="rounded-full px-6 py-3 bg-espresso text-ivory text-xs uppercase tracking-[0.18em] font-medium hover:bg-terracotta transition-colors"
                  >
                    Submit Another Request
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello Bella Cafe! I just submitted a reservation request for ${submittedState.name} on ${submittedState.date} at ${submittedState.time}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full px-6 py-3 border border-hairline text-xs uppercase tracking-[0.18em] text-espresso hover:border-espresso transition-colors"
                  >
                    Follow up on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {error && (
                  <div
                    role="alert"
                    className="p-4 border border-terracotta bg-terracotta/10 text-sm text-terracotta"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="res-name"
                      className="block text-[11px] uppercase tracking-[0.2em] text-espresso-muted mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full rounded-xl bg-ivory border border-hairline px-4 py-3 text-sm text-espresso focus:border-espresso focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-phone"
                      className="block text-[11px] uppercase tracking-[0.2em] text-espresso-muted mb-2"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98390 XXXXX"
                      className="w-full rounded-xl bg-ivory border border-hairline px-4 py-3 text-sm text-espresso focus:border-espresso focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <label
                      htmlFor="res-date"
                      className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-espresso-muted mb-2"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Date *
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      required
                      min={today}
                      value={reservationDate}
                      onChange={(e) => setReservationDate(e.target.value)}
                      className="w-full rounded-xl bg-ivory border border-hairline px-4 py-3 text-sm text-espresso focus:border-espresso focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-time"
                      className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-espresso-muted mb-2"
                    >
                      <Clock className="w-3.5 h-3.5" /> Time *
                    </label>
                    <select
                      id="res-time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full rounded-xl bg-ivory border border-hairline px-4 py-3 text-sm text-espresso focus:border-espresso focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="res-guests"
                      className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-espresso-muted mb-2"
                    >
                      <Users className="w-3.5 h-3.5" /> Guests *
                    </label>
                    <select
                      id="res-guests"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-xl bg-ivory border border-hairline px-4 py-3 text-sm text-espresso focus:border-espresso focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((count) => (
                        <option key={count} value={count}>
                          {count} {count === 1 ? "Guest" : "Guests"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="res-notes"
                    className="block text-[11px] uppercase tracking-[0.2em] text-espresso-muted mb-2"
                  >
                    Special Requests (Optional)
                  </label>
                  <textarea
                    id="res-notes"
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Window table preference, birthday cake note, or dietary allergies..."
                    className="w-full rounded-xl bg-ivory border border-hairline px-4 py-3 text-sm text-espresso focus:border-espresso focus:outline-none resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-espresso-muted">
                    Submission creates a pending request; confirmation follows host review.
                  </p>
                  <MagneticButton
                    type="submit"
                    disabled={submitting}
                    className="bg-espresso text-ivory px-8 py-4 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-terracotta disabled:opacity-50"
                  >
                    {submitting ? "Sending Request..." : "Request Table"}
                  </MagneticButton>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
