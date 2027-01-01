import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback, slugifyService } from "@/lib/siteData";

const ServiceDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const data = getSiteData();

  const serviceIndex = data.services.findIndex(
    (s) => (s.slug && s.slug === slug) || slugifyService(s.title) === slug
  );

  const service = serviceIndex >= 0 ? data.services[serviceIndex] : undefined;

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    service: service?.title || "",
    details: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (service) {
      setFormData((prev) => ({ ...prev, service: service.title }));
      setOpenFaqIndex(0);
    }
  }, [service?.title]);

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  const serviceSlug = service.slug || slugifyService(service.title);
  const heroPhoto = data.media.serviceImages[serviceIndex] || service.image || data.media.heroImage;
  const serviceLower = service.title.toLowerCase();

  const highlights =
    service.highlights && service.highlights.length > 0
      ? service.highlights
      : [
          `On-site assessment and clear written scope for ${serviceLower}`,
          `Upfront, itemized pricing before any work begins`,
          `Experienced local crew familiar with ${data.city} homes and businesses`,
          `Quality-grade materials built for long-term performance`,
          `Direct communication and scheduled arrival windows`,
          `Thorough jobsite protection and complete cleanup after completion`,
        ];

  const faqs =
    service.faqs && service.faqs.length > 0
      ? service.faqs
      : [
          {
            q: `How do I get an estimate for ${serviceLower} in ${data.city}?`,
            a: `Submit the quote form on this page or call ${data.businessName} at ${data.phone}. We will review your project details and schedule a convenient time to provide a clear written estimate.`,
          },
          {
            q: `Are you licensed and insured for ${serviceLower}?`,
            a: `Yes. ${data.businessName} operates as a licensed and insured local contractor serving ${data.location} and surrounding communities.`,
          },
          {
            q: `How long does a typical ${serviceLower} job take?`,
            a: `Timelines depend on project scope and site conditions. Before we start, we provide a clear schedule so you know what to expect from day one through final walkthrough.`,
          },
          {
            q: `What areas near ${data.city} do you serve?`,
            a:
              data.areas.length > 0
                ? `We proudly serve ${data.location} along with ${data.areas.slice(0, 6).join(", ")}.`
                : `We proudly serve homeowners and businesses across ${data.location} and nearby communities.`,
          },
        ];

  const otherServices = data.services
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => idx !== serviceIndex);

  const canonicalBase = data.canonicalUrl ? data.canonicalUrl.replace(/\/+$/, "") : "";
  const buildAbsoluteUrl = (path: string) => {
    if (!canonicalBase) return path;
    return !path || path === "/" ? canonicalBase : `${canonicalBase}${path}`;
  };

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.title,
      serviceType: service.title,
      description: service.desc,
      image: heroPhoto,
      url: buildAbsoluteUrl(`/services/${serviceSlug}`),
      provider: canonicalBase
        ? { "@id": `${canonicalBase}#business` }
        : {
            "@type": "LocalBusiness",
            name: data.businessName,
            telephone: data.phone,
            address: {
              "@type": "PostalAddress",
              streetAddress: data.address || undefined,
              addressLocality: data.city,
              addressRegion: data.state,
            },
          },
      areaServed:
        data.areas.length > 0
          ? data.areas.map((area) => ({ "@type": "City", name: area }))
          : { "@type": "City", name: `${data.city}, ${data.state}` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: buildAbsoluteUrl("/"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Services",
          item: buildAbsoluteUrl("/services"),
        },
        {
          "@type": "ListItem",
          position: 3,
          name: service.title,
          item: buildAbsoluteUrl(`/services/${serviceSlug}`),
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setFormData({
        fullName: "",
        phone: "",
        email: "",
        service: service.title,
        details: "",
      });
      setTimeout(() => setSubmitted(false), 7000);
    }, 550);
  };

  const steps = [
    {
      number: "01",
      title: "Free Inspection & Scope",
      desc: `Tell us about your ${serviceLower} needs. We inspect the site and walk through your goals and priorities.`,
    },
    {
      number: "02",
      title: "Clear Written Quote",
      desc: "You receive a straightforward, itemized estimate with honest timelines and zero hidden charges.",
    },
    {
      number: "03",
      title: "Clean, On-Time Work",
      desc: "Our crew completes the job carefully, protects your property, and leaves the space spotless.",
    },
  ];

  return (
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`${service.title} in ${data.city}, ${data.state} | ${data.businessName}`}
        description={`Professional ${serviceLower} in ${data.location} by ${data.businessName}. Call ${data.phone} for a fast free estimate.`}
        canonicalPath={`/services/${serviceSlug}`}
        jsonLd={jsonLd}
      />

      {/* Hero Banner with Sticky Quote Form */}
      <section className="relative bg-[#0f172a] text-white py-14 lg:py-20 border-b-4 border-primary">
        <div className="absolute inset-0 z-0">
          <img
            src={heroPhoto}
            alt={`${service.title} in ${data.location}`}
            {...({ fetchpriority: "high" } as Record<string, string>)}
            decoding="async"
            onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-[#0f172a]/80" />
        </div>

        <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 flex flex-col items-start">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-300 mb-6"
            >
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <ChevronRight size={14} className="text-slate-500" />
              <Link to="/services" className="hover:text-white transition-colors">
                Services
              </Link>
              <ChevronRight size={14} className="text-slate-500" />
              <span className="text-white font-semibold">{service.title}</span>
            </nav>

            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] mb-4" style={{ color: "hsl(var(--primary-light))" }}>
              <span className="w-6 h-[2px] bg-primary" />
              {data.tradeDisplay} Service
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] mb-6 text-white">
              {service.title} in{" "}
              <span style={{ color: "hsl(var(--primary-light))" }}>
                {data.city}, {data.state}
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-200 leading-relaxed mb-8 max-w-2xl">
              {service.desc}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mb-8">
              <a href={`tel:${data.phoneRaw}`} className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary-deep text-primary-foreground rounded-[4px] h-14 px-8 text-base font-bold w-full transition-colors"
                >
                  <Phone size={18} className="mr-2" />
                  Call {data.phone}
                </Button>
              </a>
              <Link to="/gallery" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-[4px] h-14 px-8 text-base font-bold w-full bg-transparent border-2 border-white/40 text-white hover:bg-white/10 hover:text-white"
                >
                  View Our Work
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-3 pt-4 border-t border-white/15 w-full text-sm font-semibold text-slate-200">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} style={{ color: "hsl(var(--primary-light))" }} />
                Licensed &amp; Insured
              </span>
              <span className="flex items-center gap-2">
                <Check size={16} style={{ color: "hsl(var(--primary-light))" }} />
                Free Estimates
              </span>
              <span className="flex items-center gap-2">
                <Star size={16} className="fill-[#f59e0b] text-[#f59e0b]" />
                {data.rating} Star Rated
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24" id="quote">
            <div className="bg-[#0f172a] rounded-[3px] border border-white/10 shadow-2xl p-6 md:p-8 relative overflow-hidden text-white">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
              <h2 className="font-display text-2xl font-extrabold text-white mb-1.5">
                Request a Free Quote
              </h2>
              <p className="text-slate-300 mb-6 text-sm">
                Get a fast estimate for <strong className="text-white">{service.title}</strong> in {data.city}.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="svc-quote-name" className="text-sm font-semibold text-slate-100">Full Name</label>
                    <input
                      id="svc-quote-name"
                      name="fullName"
                      autoComplete="name"
                      required
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full rounded-[3px] border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="svc-quote-phone" className="text-sm font-semibold text-slate-100">Phone</label>
                    <input
                      id="svc-quote-phone"
                      name="phone"
                      autoComplete="tel"
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full rounded-[3px] border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                      placeholder={data.phone}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="svc-quote-email" className="text-sm font-semibold text-slate-100">Email</label>
                  <input
                    id="svc-quote-email"
                    name="email"
                    autoComplete="email"
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-[3px] border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900"
                    placeholder="john@example.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="svc-quote-service" className="text-sm font-semibold text-slate-100">Service Needed</label>
                  <select
                    id="svc-quote-service"
                    name="service"
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full rounded-[3px] border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-800"
                  >
                    {data.services.map((s, idx) => (
                      <option key={idx} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="svc-quote-details" className="text-sm font-semibold text-slate-100">Project Details</label>
                  <textarea
                    id="svc-quote-details"
                    name="details"
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    rows={3}
                    className="w-full rounded-[4px] border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900 resize-none"
                    placeholder={`Briefly describe your ${serviceLower} project...`}
                  />
                </div>

                {submitted ? (
                  <div className="p-3.5 bg-green-50 text-green-900 rounded-[4px] text-sm font-medium text-center border border-green-300">
                    Quote request received! On your live site, {data.businessName} gets an instant notification and the homeowner receives an automatic SMS reply within seconds.
                  </div>
                ) : (
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary-deep text-primary-foreground rounded-[4px] h-12 text-base font-bold mt-2 transition-colors"
                  >
                    {submitting ? "Sending..." : "Get My Free Quote"}
                    {!submitting && <ArrowRight size={18} className="ml-2" />}
                  </Button>
                )}

                <p className="text-center text-[11px] text-slate-500 mt-2">
                  By submitting this form, you agree to receive text messages regarding your estimate.
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* What's Included */}
      <section className="py-20 bg-primary-soft">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
                <span className="w-6 h-[2px] bg-primary" />
                Scope &amp; Deliverables
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                What&apos;s Included with Our {service.title}
              </h2>
              <p className="text-slate-600 text-lg mb-8 leading-relaxed">
                Every {serviceLower} project by {data.businessName} is completed with careful preparation, honest communication, and clean workmanship.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                {highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 rounded-[4px] bg-slate-50 border border-slate-200"
                  >
                    <CheckCircle2 size={20} className="text-primary shrink-0 mt-0.5" />
                    <span className="text-sm font-semibold text-slate-800 leading-snug">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[3px] overflow-hidden border border-slate-200 shadow-[6px_6px_0px_#e2e8f0]">
                <img
                  src={heroPhoto}
                  alt={`${service.title} by ${data.businessName}`}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                  className="w-full h-[360px] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our 3-Step Process */}
      <section className="py-20 bg-[#0f172a] border-t-4 border-primary">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
                <span className="w-6 h-[2px] bg-primary" />
                How It Works
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                Our 3-Step Process
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300">
              <ClipboardList size={18} className="text-primary" />
              Straightforward from first call to final walkthrough
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className="bg-white rounded-[6px] border border-slate-200 border-t-4 border-t-primary p-7"
              >
                <span className="font-display text-4xl font-extrabold text-slate-200 block mb-4">
                  {step.number}
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                  {step.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 bg-slate-100 contractor-stripe border-t border-slate-200">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
              <span className="w-6 h-[2px] bg-primary" />
              Common Questions
              <span className="w-6 h-[2px] bg-primary" />
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {service.title} FAQs
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-slate-50 rounded-[6px] border border-slate-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-display font-bold text-slate-900 hover:bg-slate-100/70 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={20}
                      className={`text-primary shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-0 bg-white text-slate-600 leading-relaxed border-t border-slate-200">
                      <p className="pt-4">{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Other Services Internal Linking Silo */}
      {otherServices.length > 0 && (
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <div>
                <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-3">
                  <span className="w-6 h-[2px] bg-primary" />
                  More Services
                </div>
                <h2 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight">
                  Other {data.tradeDisplay} Services
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center font-bold text-sm text-primary hover:text-primary-deep uppercase tracking-wide"
              >
                All Services <ArrowRight size={16} className="ml-1.5" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherServices.map(({ item, idx }) => {
                const otherSlug = item.slug || slugifyService(item.title);
                return (
                  <Link
                    key={otherSlug}
                    to={`/services/${otherSlug}`}
                    className="bg-white rounded-[6px] border border-slate-200 p-6 hover:border-primary hover:shadow-md transition-all group flex flex-col"
                  >
                    <div className="h-40 rounded-[4px] overflow-hidden mb-5 border border-slate-100">
                      <img
                        src={data.media.serviceImages[idx] || item.image}
                        alt={`${item.title} in ${data.city}`}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">
                      {item.desc}
                    </p>
                    <span className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-primary">
                      View Details <ArrowRight size={14} className="ml-1" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Service Areas */}
      {data.areas.length > 0 && (
        <section className="py-16 bg-white border-t border-slate-200">
          <div className="container mx-auto px-4 text-center max-w-4xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
              <span className="w-6 h-[2px] bg-primary" />
              Service Areas
              <span className="w-6 h-[2px] bg-primary" />
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-slate-900 mb-8">
              Serving {data.location} &amp; Surrounding Areas
            </h2>
            <div className="flex flex-wrap justify-center gap-2.5">
              {data.areas.map((area, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-[3px] border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-sm font-semibold text-slate-800"
                >
                  <MapPin size={14} className="text-primary shrink-0" />
                  {area}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bottom CTA Banner */}
      <section className="py-20 bg-primary text-primary-foreground text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-6 text-primary-foreground">
            Ready for {service.title} in {data.city}?
          </h2>
          <p className="text-primary-foreground/85 text-lg mb-10">
            Call {data.businessName} or request a written estimate online. Fast, clear communication from day one.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              type="button"
              size="lg"
              onClick={() => {
                document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-white text-slate-900 hover:bg-slate-100 border border-slate-900/15 rounded-[4px] text-lg h-14 px-10 font-bold"
            >
              Get a Free Quote
              <ArrowRight size={18} className="ml-2" />
            </Button>
            <a href={`tel:${data.phoneRaw}`}>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-2 border-current text-primary-foreground hover:bg-black/10 hover:text-primary-foreground rounded-[4px] text-lg h-14 px-8 font-bold"
              >
                <Phone size={18} className="mr-2" />
                Call {data.phone}
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServiceDetail;
