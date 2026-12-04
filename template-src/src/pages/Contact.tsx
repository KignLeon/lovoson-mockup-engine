import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  Calendar as CalendarIcon,
  CheckCircle2,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { getSiteData } from "@/lib/siteData";
import { GoogleLogo } from "@/components/GoogleReviewsGrid";

function getDemoSlotsForDate(date: Date | undefined): string[] {
  if (!date) return [];
  const day = date.getDay();
  // Sunday closed by default in demo calendar
  if (day === 0) return [];
  const hours = day === 6 ? [9, 10, 11, 13, 14] : [8, 9, 10, 11, 13, 14, 15, 16];
  return hours.map((h) => {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, 0, 0);
    return d.toISOString();
  });
}

const BookingWidget = () => {
  const data = getSiteData();
  const [date, setDate] = useState<Date | undefined>(() => {
    const d = new Date();
    d.setDate(d.getDate() + (d.getDay() === 6 ? 2 : 1));
    return d;
  });
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [step, setStep] = useState<"calendar" | "form" | "success">("calendar");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const availableSlots = useMemo(() => getDemoSlotsForDate(date), [date]);

  const handleDateSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    setSelectedSlot(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep("success");
    }, 550);
  };

  return (
    <div className="glass-card rounded-2xl p-6 md:p-8 border-primary/20 bg-white text-left max-w-4xl mx-auto shadow-xl">
      {step === "calendar" && (
        <div className="grid md:grid-cols-[auto_1fr] gap-8">
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">1. Select a Date</h3>
            <div className="border border-slate-200 rounded-xl p-2 bg-slate-50/50 inline-block">
              <Calendar
                mode="single"
                selected={date}
                onSelect={handleDateSelect}
                disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                className="mx-auto"
              />
            </div>
          </div>

          <div className="flex flex-col h-full">
            <h3 className="text-xl font-bold text-slate-900 mb-4">2. Select a Time</h3>
            <div className="flex-1 min-h-[260px] max-h-[340px] overflow-y-auto pr-1">
              {!date ? (
                <div className="flex items-center justify-center h-full text-slate-500 italic">
                  Please select a date first
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-500 italic">
                  No slots on Sundays. Pick a weekday or Saturday!
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {availableSlots.map((slot) => {
                    const slotDate = new Date(slot);
                    const timeString = format(slotDate, "h:mm a");
                    const isSelected = selectedSlot === slot;

                    return (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-3 px-4 rounded-lg border text-center font-medium transition-all ${
                          isSelected
                            ? "bg-primary text-white border-primary shadow-md"
                            : "bg-white border-slate-200 text-slate-700 hover:border-primary/50 hover:bg-primary/5"
                        }`}
                      >
                        {timeString}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <Button
                type="button"
                className="w-full btn-gradient rounded-xl h-12 text-base font-semibold"
                disabled={!selectedSlot}
                onClick={() => setStep("form")}
              >
                Continue to Details
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === "form" && (
        <div className="max-w-xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => setStep("calendar")}
              className="text-primary hover:underline text-sm font-medium"
            >
              &larr; Back to Calendar
            </button>
          </div>

          <div className="mb-6 bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-primary shadow-sm shrink-0">
              <CalendarIcon size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Selected Estimate Slot</p>
              <p className="text-lg font-bold text-slate-900">
                {selectedSlot ? format(new Date(selectedSlot), "EEEE, MMMM d, yyyy 'at' h:mm a") : ""}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">First Name *</label>
                <input
                  required
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Last Name *</label>
                <input
                  required
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Email *</label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Phone *</label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Additional Notes</label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full btn-gradient rounded-xl h-14 text-lg font-semibold mt-4"
            >
              {submitting ? "Confirming..." : "Confirm Booking ⚡"}
            </Button>
          </form>
        </div>
      )}

      {step === "success" && (
        <div className="py-12 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-500 mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h3 className="text-3xl font-extrabold text-slate-900 mb-4">Booking Confirmed!</h3>
          <p className="text-lg text-slate-600 mb-8 max-w-md">
            Thank you, {formData.firstName}. Your estimate with {data.businessName} is scheduled for{" "}
            <strong>{selectedSlot ? format(new Date(selectedSlot), "MMMM d 'at' h:mm a") : ""}</strong>.
            On your live site, automatic SMS reminders go out automatically so customers never no-show.
          </p>
          <Button
            type="button"
            onClick={() => {
              setStep("calendar");
              setSelectedSlot(null);
              setFormData({ firstName: "", lastName: "", email: "", phone: "", notes: "" });
            }}
            variant="outline"
            className="rounded-xl h-12 px-8"
          >
            Book Another Appointment
          </Button>
        </div>
      )}
    </div>
  );
};

const Contact = () => {
  const data = getSiteData();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    service: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setFormData({ firstName: "", lastName: "", phone: "", email: "", service: "", message: "" });
      setTimeout(() => setSubmitted(false), 7000);
    }, 550);
  };

  return (
    <div className="flex flex-col w-full">
      <SEO
        title={`Contact Us | ${data.businessName} in ${data.city}`}
        description={`Get in touch with ${data.businessName} for a free quote on your ${data.tradeLower} project in ${data.location}.`}
      />

      {/* Hero */}
      <section className="bg-slate-50 pt-16 pb-20 border-b border-slate-200">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-500 mb-6">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900">Contact</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6">
            Get in <span className="text-gradient">Touch</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
            Ready to start your project? Contact {data.businessName} today for a free consultation and estimate.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Left: Form */}
            <div className="glass-card rounded-2xl p-8 md:p-10 shadow-xl border-primary/10">
              <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Request a Free Quote</h3>
              <p className="text-slate-600 mb-6">
                Fill out the form below and {data.businessName} will get right back to you.
              </p>

              <div className="flex items-center gap-3 mb-8 p-3 bg-slate-50 rounded-xl border border-slate-100 w-max">
                <GoogleLogo className="w-5 h-5" />
                <div className="flex items-center gap-1">
                  <span className="font-bold text-slate-900 text-sm">{data.rating}</span>
                  <Star size={14} className="fill-[#f59e0b] text-[#f59e0b]" />
                </div>
                <span className="text-slate-300">|</span>
                <span className="text-xs font-medium text-slate-600">
                  {data.reviewCount > 0 ? `${data.reviewCount} Reviews` : "5-Star Rated"}
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">First Name</label>
                    <input
                      required
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50"
                      placeholder="John"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Last Name</label>
                    <input
                      required
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Phone</label>
                    <input
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50"
                      placeholder={data.phone}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Email</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Service Needed</label>
                  <select
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50 text-slate-700"
                  >
                    <option value="">Select a service...</option>
                    {data.services.map((s, idx) => (
                      <option key={idx} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Message</label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50 resize-none"
                    placeholder="How can we help you?"
                  />
                </div>

                {submitted ? (
                  <div className="p-4 bg-green-50 text-green-800 rounded-xl text-center font-medium border border-green-200">
                    Thank you! On your live site, {data.businessName} is alerted immediately and automated SMS follow-up starts right away.
                  </div>
                ) : (
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full btn-gradient rounded-xl h-14 text-lg font-semibold mt-4"
                  >
                    {submitting ? "Sending..." : "Send Message ⚡"}
                  </Button>
                )}
              </form>
            </div>

            {/* Right: Info */}
            <div className="flex flex-col gap-6">
              <div className="glass-card p-8 rounded-2xl flex items-start gap-6">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                  <Phone size={28} className="text-primary" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-900 mb-2">Call Us</h4>
                  <p className="text-slate-600 mb-3">We&apos;re available to answer your questions.</p>
                  <a
                    href={`tel:${data.phoneRaw}`}
                    className="text-2xl font-extrabold text-primary hover:text-primary-deep transition-colors"
                  >
                    {data.phone}
                  </a>
                </div>
              </div>

              <div className="glass-card p-8 rounded-2xl flex items-start gap-6">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                  <Mail size={28} className="text-primary" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xl font-bold text-slate-900 mb-2">Email Us</h4>
                  <p className="text-slate-600 mb-3">Send us an email anytime.</p>
                  <a
                    href={`mailto:${data.email}`}
                    className="text-lg font-bold text-primary hover:text-primary-deep transition-colors break-all"
                  >
                    {data.email}
                  </a>
                </div>
              </div>

              <div className="glass-card p-8 rounded-2xl flex items-start gap-6">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                  <MapPin size={28} className="text-primary" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-900 mb-2">Location</h4>
                  <p className="text-slate-600 font-medium">{data.address || data.location}</p>
                  <p className="text-slate-500 text-sm mt-1">
                    Serving {data.city} and surrounding areas
                  </p>
                </div>
              </div>

              <div className="glass-card p-8 rounded-2xl flex items-start gap-6">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                  <Clock size={28} className="text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-bold text-slate-900 mb-2">Business Hours</h4>
                  <ul className="space-y-1.5 text-sm text-slate-600">
                    {data.weekdayHours.length > 0 ? (
                      data.weekdayHours.map((line, i) => (
                        <li key={i} className="font-medium">
                          {line}
                        </li>
                      ))
                    ) : (
                      <li className="font-medium">{data.hours}</li>
                    )}
                  </ul>
                  <p className="text-primary font-semibold text-sm mt-4">
                    Fast local response available
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calendar */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <div className="section-tag mb-4">Schedule Online</div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-12">
            Book Your Free Consultation
          </h2>

          <BookingWidget />
        </div>
      </section>

      {/* Map */}
      <div className="w-full h-[400px] bg-slate-200">
        <iframe
          src={`https://maps.google.com/maps?q=${data.mapQueryEncoded}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={`${data.businessName} Location Map`}
        />
      </div>
    </div>
  );
};

export default Contact;
