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
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { getSiteData } from "@/lib/siteData";
import { GoogleLogo } from "@/components/GoogleReviewsGrid";
import { ContractorBadge } from "@/components/ContractorBadge";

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
    <div className="bg-white rounded-[6px] p-6 md:p-8 border border-slate-200 border-t-4 border-t-primary text-left max-w-4xl mx-auto shadow-md">
      {step === "calendar" && (
        <div className="grid md:grid-cols-[auto_1fr] gap-8">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-4">
              1. Select a Date
            </h3>
            <div className="border border-slate-200 rounded-[4px] p-2 bg-slate-50 inline-block">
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
            <h3 className="font-display text-xl font-bold text-slate-900 mb-4">
              2. Select a Time
            </h3>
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
                        className={`py-3 px-4 rounded-[4px] border text-center font-semibold transition-all ${
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "bg-white border-slate-300 text-slate-800 hover:border-primary hover:bg-slate-50"
                        }`}
                      >
                        {timeString}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200">
              <Button
                type="button"
                className="w-full bg-primary hover:bg-primary-deep text-primary-foreground rounded-[4px] h-12 text-base font-bold transition-colors"
                disabled={!selectedSlot}
                onClick={() => setStep("form")}
              >
                Continue to Details
                <ArrowRight size={18} className="ml-2" />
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
              className="text-primary hover:underline text-sm font-bold"
            >
              &larr; Back to Calendar
            </button>
          </div>

          <div className="mb-6 bg-slate-50 border border-slate-200 border-l-4 border-l-primary rounded-[4px] p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#0f172a] rounded-[4px] flex items-center justify-center text-white shrink-0">
              <CalendarIcon size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                Selected Estimate Slot
              </p>
              <p className="text-lg font-bold text-slate-900">
                {selectedSlot ? format(new Date(selectedSlot), "EEEE, MMMM d, yyyy 'at' h:mm a") : ""}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-800">First Name *</label>
                <input
                  required
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-800">Last Name *</label>
                <input
                  required
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-800">Email *</label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-800">Phone *</label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-800">Additional Notes</label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900 resize-none"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary hover:bg-primary-deep text-primary-foreground rounded-[4px] h-14 text-lg font-bold mt-4 transition-colors"
            >
              {submitting ? "Confirming..." : "Confirm Booking"}
              {!submitting && <ArrowRight size={18} className="ml-2" />}
            </Button>
          </form>
        </div>
      )}

      {step === "success" && (
        <div className="py-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-green-100 rounded-[6px] flex items-center justify-center text-green-600 mb-6 border border-green-200">
            <CheckCircle2 size={36} />
          </div>
          <h3 className="font-display text-3xl font-extrabold text-slate-900 mb-4">
            Booking Confirmed!
          </h3>
          <p className="text-lg text-slate-600 mb-8 max-w-md leading-relaxed">
            Thank you, {formData.firstName}. Your estimate with {data.businessName} is scheduled for{" "}
            <strong>{selectedSlot ? format(new Date(selectedSlot), "MMMM d 'at' h:mm a") : ""}</strong>.
            On your live site, customers get fast confirmation and direct text updates with the crew.
          </p>
          <Button
            type="button"
            onClick={() => {
              setStep("calendar");
              setSelectedSlot(null);
              setFormData({ firstName: "", lastName: "", email: "", phone: "", notes: "" });
            }}
            variant="outline"
            className="rounded-[4px] h-12 px-8 border-2 border-slate-300 text-slate-800 hover:border-slate-900 font-bold"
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
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`Contact Us | ${data.businessName} in ${data.city}`}
        description={`Get in touch with ${data.businessName} for a free quote on your ${data.tradeLower} project in ${data.location}.`}
        canonicalPath="/contact"
      />

      {/* Hero */}
      <section className="bg-[#0f172a] text-white pt-16 pb-20 border-b-4 border-primary">
        <div className="container mx-auto px-4 text-center">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 text-sm font-medium text-slate-300 mb-6"
          >
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight size={14} className="text-slate-500" />
            <span className="text-white font-semibold">Contact</span>
          </nav>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6">
            Get in{" "}
            <span style={{ color: "hsl(var(--primary-light))" }}>Touch</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Ready to start your project? Contact {data.businessName} today for a free consultation and estimate.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 bg-slate-100 contractor-stripe">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-14">
            {/* Left: Form */}
            <div className="bg-white rounded-[6px] p-8 md:p-10 shadow-md border border-slate-200 border-t-4 border-t-primary">
              <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-2">
                Request a Free Quote
              </h2>
              <p className="text-slate-600 mb-6">
                Fill out the form below and {data.businessName} will get right back to you.
              </p>

              <div className="flex items-center gap-3 mb-8 p-3 bg-slate-50 rounded-[4px] border border-slate-200 w-max">
                <GoogleLogo className="w-5 h-5" />
                <div className="flex items-center gap-1">
                  <span className="font-bold text-slate-900 text-sm">{data.rating}</span>
                  <Star size={14} className="fill-[#f59e0b] text-[#f59e0b]" />
                </div>
                <span className="text-slate-300">|</span>
                <span className="text-xs font-semibold text-slate-700">
                  {data.reviewCount > 0 ? `${data.reviewCount} Reviews` : "5-Star Rated"}
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-800">First Name</label>
                    <input
                      required
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                      placeholder="John"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-800">Last Name</label>
                    <input
                      required
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-800">Phone</label>
                    <input
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                      placeholder={data.phone}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-800">Email</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-800">Service Needed</label>
                  <select
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-800"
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
                  <label className="text-sm font-semibold text-slate-800">Message</label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                    className="w-full rounded-[4px] border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900 resize-none"
                    placeholder="How can we help you?"
                  />
                </div>

                {submitted ? (
                  <div className="p-4 bg-green-50 text-green-900 rounded-[4px] text-center font-medium border border-green-300">
                    Thank you! On your live site, {data.businessName} is alerted immediately with fast confirmation and direct text updates with the crew.
                  </div>
                ) : (
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary-deep text-primary-foreground rounded-[4px] h-14 text-lg font-bold mt-4 transition-colors"
                  >
                    {submitting ? "Sending..." : "Send Message"}
                    {!submitting && <ArrowRight size={18} className="ml-2" />}
                  </Button>
                )}
              </form>
            </div>

            {/* Right: Info */}
            <div className="flex flex-col gap-5">
              <div className="bg-slate-50 border border-slate-200 p-7 rounded-[3px] flex items-start gap-5">
                <ContractorBadge variant="dark" size="md">
                  <Phone size={21} strokeWidth={2.4} />
                </ContractorBadge>
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-1.5">Call Us</h3>
                  <p className="text-slate-600 mb-2 text-sm">We&apos;re available to answer your questions.</p>
                  <a
                    href={`tel:${data.phoneRaw}`}
                    className="font-display text-2xl font-extrabold text-primary hover:text-primary-deep transition-colors"
                  >
                    {data.phone}
                  </a>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-7 rounded-[3px] flex items-start gap-5">
                <ContractorBadge variant="dark" size="md">
                  <Mail size={21} strokeWidth={2.4} />
                </ContractorBadge>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-1.5">Email Us</h3>
                  <p className="text-slate-600 mb-2 text-sm">Send us an email anytime.</p>
                  <a
                    href={`mailto:${data.email}`}
                    className="text-lg font-bold text-primary hover:text-primary-deep transition-colors break-all"
                  >
                    {data.email}
                  </a>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-7 rounded-[3px] flex items-start gap-5">
                <ContractorBadge variant="dark" size="md">
                  <MapPin size={21} strokeWidth={2.4} />
                </ContractorBadge>
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-1.5">Location</h3>
                  <p className="text-slate-800 font-semibold">{data.address || data.location}</p>
                  <p className="text-slate-500 text-sm mt-1">
                    Serving {data.city} and surrounding areas
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-7 rounded-[3px] flex items-start gap-5">
                <ContractorBadge variant="dark" size="md">
                  <Clock size={21} strokeWidth={2.4} />
                </ContractorBadge>
                <div className="flex-1">
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
                    Business Hours
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700">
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
                  <p className="text-primary font-bold text-sm mt-4">
                    Fast local response available
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calendar */}
      <section className="py-24 bg-primary-soft border-t border-slate-200">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
            <span className="w-6 h-[2px] bg-primary" />
            Schedule Online
            <span className="w-6 h-[2px] bg-primary" />
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-12">
            Book Your Free Consultation
          </h2>

          <BookingWidget />
        </div>
      </section>

      {/* Map */}
      <div className="w-full h-[400px] bg-slate-200 border-t border-slate-200">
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
