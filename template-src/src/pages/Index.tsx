import { useState } from "react";
import {
  Check,
  Star,
  ShieldCheck,
  Wrench,
  ThumbsUp,
  BadgeDollarSign,
  ArrowRight,
  Phone,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback, slugifyService } from "@/lib/siteData";
import { GoogleLogo, GoogleFiveStarBadge, GoogleReviewsGrid } from "@/components/GoogleReviewsGrid";
import { ContractorBadge } from "@/components/ContractorBadge";

const Index = () => {
  const data = getSiteData();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    service: "",
    details: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setFormData({ fullName: "", phone: "", email: "", service: "", details: "" });
      setTimeout(() => setSubmitted(false), 7000);
    }, 550);
  };

  const featuredServices = data.services.slice(0, 3);
  const galleryPreview = data.media.galleryImages.slice(0, 4);
  const reviewStatNumber = data.reviewCount > 0 ? `${data.reviewCount}+` : "500+";
  const reviewStatLabel = data.reviewCount > 0 ? "Google Reviews" : "Projects Completed";
  const faqs = data.faqs && data.faqs.length > 0 ? data.faqs : [];

  const homeJsonLd =
    faqs.length > 0
      ? {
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
        }
      : undefined;

  return (
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`${data.businessName} | Professional ${data.tradeDisplay} Services in ${data.city}`}
        description={`${data.businessName} delivers reliable ${data.tradeLower} services for ${data.location} homes and businesses. Quality workmanship, honest pricing, and results you can trust.`}
        canonicalPath="/"
        jsonLd={homeJsonLd}
      />

      {/* 1. HERO */}
      <section className="relative w-full min-h-[85vh] flex items-center pt-12 pb-24 lg:py-16 bg-[#0f172a]">
        <div className="absolute inset-0 z-0">
          <img
            src={data.media.heroImage}
            alt={`${data.businessName} ${data.tradeLower} in ${data.location}`}
            fetchPriority="high"
            decoding="async"
            onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0f172a]/75" />
          <div className="absolute inset-0 bg-primary/80 hidden md:block" style={{ clipPath: "polygon(0 90%, 24% 100%, 0 100%)" }} />
          <div className="absolute inset-x-0 bottom-0 h-2 bg-primary" />
        </div>

        <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-start text-white">
            <a
              href={data.googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-[4px] bg-white/10 hover:bg-white/15 border border-white/25 px-4 py-2 mb-6 transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <GoogleLogo className="w-4 h-4" />
                <span className="text-white font-semibold text-sm">Google</span>
              </div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={14} className="fill-[#f59e0b] text-[#f59e0b]" />
                ))}
              </div>
              <span className="text-white/95 text-sm font-semibold">
                {data.rating} Rating{data.reviewCount > 0 ? ` (${data.reviewCount} Reviews)` : ""}
              </span>
            </a>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.06] mb-6 text-white">
              Professional
              <br />
              <span
                className="underline decoration-4 underline-offset-8 decoration-primary"
                style={{ color: "hsl(var(--primary-light))" }}
              >
                {data.tradeDisplay} Services.
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-200 mb-8 max-w-2xl leading-relaxed">
              {data.copy.heroSubheadline}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mb-8">
              <Link to="/contact" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary-deep text-primary-foreground rounded-[4px] text-base h-14 px-8 w-full sm:w-auto font-bold transition-colors"
                >
                  Get Free Quote
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <a href={`tel:${data.phoneRaw}`} className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-[4px] text-base h-14 px-8 bg-transparent border-2 border-white/40 text-white hover:bg-white/10 hover:text-white font-bold"
                >
                  <Phone size={18} className="mr-2" />
                  Call {data.phone}
                </Button>
              </a>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-200">
              <span className="flex items-center gap-1.5">
                <Check size={16} style={{ color: "hsl(var(--primary-light))" }} /> Licensed &amp; Insured
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={16} style={{ color: "hsl(var(--primary-light))" }} /> Free Estimates
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={16} style={{ color: "hsl(var(--primary-light))" }} /> {data.rating}-Star Rated
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#0f172a] rounded-[3px] border border-white/10 shadow-2xl p-6 md:p-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-primary" />
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/15"><GoogleLogo className="w-5 h-5" /><div className="flex">{[1,2,3,4,5].map((s)=>(<Star key={s} size={14} className="fill-[#f59e0b] text-[#f59e0b]" />))}</div><span className="text-xs font-bold text-slate-200 uppercase tracking-wide">{data.rating} on Google</span></div>
              <h3 className="font-display uppercase text-3xl font-extrabold text-white mb-1.5">
                Get a Free Quote
              </h3>
              <p className="text-slate-300 mb-5 text-sm">
                Tell {data.businessName} about your project and get a fast response.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="hero-quote-name" className="text-sm font-semibold text-slate-100">Full Name</label>
                    <input
                      id="hero-quote-name"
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
                    <label htmlFor="hero-quote-phone" className="text-sm font-semibold text-slate-100">Phone</label>
                    <input
                      id="hero-quote-phone"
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
                  <label htmlFor="hero-quote-email" className="text-sm font-semibold text-slate-100">Email</label>
                  <input
                    id="hero-quote-email"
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
                  <label htmlFor="hero-quote-service" className="text-sm font-semibold text-slate-100">Service Needed</label>
                  <select
                    id="hero-quote-service"
                    name="service"
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full rounded-[3px] border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-800"
                  >
                    <option value="">Select a service...</option>
                    {data.services.map((s, idx) => (
                      <option key={idx} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="hero-quote-details" className="text-sm font-semibold text-slate-100">Project Details</label>
                  <textarea
                    id="hero-quote-details"
                    name="details"
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    rows={3}
                    className="w-full rounded-[4px] border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors bg-white text-slate-900 resize-none"
                    placeholder="Briefly describe what you need help with..."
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

      {/* 2. STATS BAR */}
      <section className="py-10 bg-white relative z-20 -mt-10 mx-4 rounded-[6px] shadow-lg border border-slate-200 border-t-4 border-t-primary max-w-7xl lg:mx-auto">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:divide-x divide-slate-200">
            <div className="flex flex-col items-center text-center px-4">
              <span className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-1">
                {data.yearsExp}+
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Years Experience
              </span>
            </div>
            <div className="flex flex-col items-center text-center px-4">
              <span className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-1 flex items-center gap-1.5">
                {data.rating}
                <Star className="fill-[#f59e0b] text-[#f59e0b]" size={22} />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Google Rating
              </span>
            </div>
            <div className="flex flex-col items-center text-center px-4">
              <span className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-1">
                {reviewStatNumber}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {reviewStatLabel}
              </span>
            </div>
            <div className="flex flex-col items-center text-center px-4">
              <span className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-1">
                100%
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Satisfaction Focus
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT PREVIEW */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="hidden sm:block absolute -bottom-4 -left-4 w-full h-full bg-slate-100 border border-slate-200 rounded-[6px] z-0" />
              <img
                src={data.media.aboutImage}
                alt={`About ${data.businessName}`}
                loading="lazy"
                decoding="async"
                onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                className="relative z-10 w-full h-[440px] sm:h-[500px] object-cover rounded-[3px] border border-slate-200 shadow-md"
              />
              <div className="absolute -bottom-6 right-2 sm:-right-6 bg-[#0f172a] text-white p-5 sm:p-6 rounded-[6px] z-20 max-w-[225px] shadow-xl border-l-4 border-primary">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-primary/20 p-2 rounded-[4px]">
                    <ShieldCheck size={20} style={{ color: "hsl(var(--primary-light))" }} />
                  </div>
                  <span className="font-display font-bold text-white text-lg">Trusted Crew</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Dedicated local {data.tradeLower} professionals serving {data.city}.
                </p>
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
                <span className="w-6 h-[2px] bg-primary" />
                About Us
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                {data.city}&apos;s Trusted <br className="hidden md:block" />
                <span className="text-primary">{data.tradeDisplay} Experts</span>
              </h2>
              <div className="space-y-4 text-lg text-slate-600 mb-8 leading-relaxed">
                <p>{data.copy.aboutParagraph1}</p>
                <p>{data.copy.aboutParagraph2}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-10">
                <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-[4px] border border-slate-200">
                  <ShieldCheck size={20} className="text-primary shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">Licensed &amp; Insured</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-[4px] border border-slate-200">
                  <Wrench size={20} className="text-primary shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">Expert Craftsmanship</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-[4px] border border-slate-200">
                  <BadgeDollarSign size={20} className="text-primary shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">Free Estimates</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-[4px] border border-slate-200">
                  <Star size={20} className="text-primary shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">{data.rating}-Star Rated</span>
                </div>
              </div>

              <Link to="/about">
                <Button className="bg-primary hover:bg-primary-deep text-primary-foreground rounded-[4px] px-8 h-12 text-base font-bold group transition-colors">
                  Learn More About Us
                  <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SERVICES PREVIEW */}
      <section className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
              <span className="w-6 h-[2px] bg-primary" />
              Our Services
              <span className="w-6 h-[2px] bg-primary" />
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
              Professional <span className="text-primary">Solutions</span>
            </h2>
            <p className="text-lg text-slate-600">{data.copy.servicesIntro}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {featuredServices.map((service, i) => {
              const serviceSlug = service.slug || slugifyService(service.title);
              const detailPath = `/services/${serviceSlug}`;
              return (
                <article
                  key={serviceSlug}
                  className="bg-white rounded-[3px] border border-slate-200 overflow-hidden group hover:border-primary hover:shadow-lg transition-all duration-300 flex flex-col"
                >
                  <Link to={detailPath} className="h-56 overflow-hidden block relative">
                    <img
                      src={data.media.serviceImages[i] || service.image}
                      alt={`${service.title} by ${data.businessName}`}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                  <div className="p-7 flex-1 flex flex-col border-t-2 border-slate-100 group-hover:border-primary transition-colors">
                    <Link to={detailPath}>
                      <h3 className="font-display text-2xl font-extrabold uppercase tracking-[0.015em] text-slate-900 mb-2.5 group-hover:text-primary transition-colors">
                        {service.title}
                      </h3>
                    </Link>
                    <p className="text-slate-600 mb-6 flex-1 leading-relaxed text-sm md:text-base">
                      {service.desc}
                    </p>
                    <Link
                      to={detailPath}
                      className="inline-flex items-center font-bold text-sm text-primary hover:text-primary-deep transition-colors uppercase tracking-wide"
                    >
                      Learn more <ArrowRight size={16} className="ml-1.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="text-center">
            <Link to="/services">
              <Button
                variant="outline"
                className="rounded-[4px] px-8 h-12 text-base font-bold border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white transition-colors"
              >
                View All Services
                <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. GALLERY PREVIEW */}
      <section className="py-24 bg-white border-t border-slate-200">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
                <span className="w-6 h-[2px] bg-primary" />
                Our Projects
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                Project <span className="text-primary">Gallery</span>
              </h2>
            </div>
            <Link to="/gallery">
              <Button
                variant="outline"
                className="rounded-[4px] px-6 h-11 text-sm font-bold border-2 border-slate-300 text-slate-800 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-colors"
              >
                View Full Gallery
                <ArrowRight size={16} className="ml-2" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryPreview.map((img, i) => (
              <Link
                key={i}
                to="/gallery"
                className={`rounded-[6px] border border-slate-200 overflow-hidden group relative block ${
                  i === 0 || i === 3
                    ? "md:col-span-2 md:row-span-2 min-h-[220px] md:min-h-[340px]"
                    : "min-h-[160px]"
                }`}
              >
                <div className="absolute inset-0 bg-[#0f172a]/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-center justify-center">
                  <div className="bg-white p-3 rounded-[4px] shadow-md transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <ArrowRight size={20} className="text-slate-900" />
                  </div>
                </div>
                <img
                  src={img}
                  alt={`${data.businessName} project ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                  className="w-full h-full object-cover aspect-square md:aspect-auto group-hover:scale-105 transition-transform duration-700"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS / GOOGLE REVIEWS */}
      <section className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
              <span className="w-6 h-[2px] bg-primary" />
              Real Reviews
              <span className="w-6 h-[2px] bg-primary" />
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-5">
              What Our Customers <span className="text-primary">Say</span>
            </h2>
            <p className="text-lg text-slate-600 mb-6">
              See what {data.city} homeowners are saying about {data.businessName} on Google.
            </p>

            <div className="flex flex-col items-center justify-center gap-2">
              <div className="flex items-center gap-3">
                <span className="font-display text-4xl font-extrabold text-slate-900">
                  {data.rating}
                </span>
                <div className="flex flex-col items-start gap-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={18} className="fill-[#f59e0b] text-[#f59e0b]" />
                    ))}
                  </div>
                  <span className="text-sm text-slate-500 font-medium">
                    {data.reviewCount > 0 ? `Based on ${data.reviewCount} reviews` : "Verified Google Reviews"}
                  </span>
                </div>
                <GoogleLogo className="w-8 h-8 ml-2" />
              </div>
            </div>
          </div>

          <div className="max-w-6xl mx-auto mb-10">
            <GoogleReviewsGrid reviews={data.reviews} />
          </div>

          <div className="text-center mb-16">
            <a href={data.googleMapsUri} target="_blank" rel="noopener noreferrer">
              <Button
                variant="outline"
                className="rounded-[4px] px-6 h-11 text-sm font-bold border-2 border-slate-300 text-slate-800 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-colors"
              >
                See All Reviews on Google
                <ArrowRight size={16} className="ml-2" />
              </Button>
            </a>
          </div>

          {/* 7. REVIEW CTA */}
          <div className="max-w-4xl mx-auto bg-white rounded-[6px] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 border border-slate-200 border-l-4 border-l-primary shadow-sm">
            <div className="text-center md:text-left">
              <h3 className="font-display text-2xl font-extrabold text-slate-900 mb-2">
                Loved Our Work? Tell Us!
              </h3>
              <p className="text-slate-600">
                Your feedback helps {data.businessName} continue providing 5-star service across {data.city}.
              </p>
            </div>
            <div className="flex flex-col items-center gap-4 shrink-0">
              <GoogleFiveStarBadge rating={data.rating} reviewCount={data.reviewCount} />
              <Button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-review-modal"))}
                className="bg-primary hover:bg-primary-deep text-primary-foreground rounded-[4px] px-8 h-12 text-base font-bold w-full transition-colors"
              >
                Leave a Review
                <Star size={16} className="ml-2 fill-current" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE US */}
      <section className="py-24 bg-white border-t border-slate-200">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
            <span className="w-6 h-[2px] bg-primary" />
            Why Choose Us
            <span className="w-6 h-[2px] bg-primary" />
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-16">
            Why {data.city} Trusts <span className="text-primary">{data.businessName}</span>
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: "Licensed & Insured",
                desc: "Fully credentialed local professionals for your peace of mind and protection.",
              },
              {
                icon: Wrench,
                title: "Expert Craftsmanship",
                desc: `${data.yearsExp}+ years of hands-on ${data.tradeLower} experience delivering clean results.`,
              },
              {
                icon: Star,
                title: `${data.rating}-Star Rated`,
                desc: `Trusted by homeowners and businesses throughout ${data.location}.`,
              },
              {
                icon: ThumbsUp,
                title: "Honest Pricing",
                desc: "Clear written quotes with transparent communication and zero surprises.",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="flex flex-col items-center text-center p-7 rounded-[3px] bg-slate-50 border border-slate-200 hover:border-primary hover:bg-white transition-colors group"
              >
                <ContractorBadge variant="dark" size="lg" className="mb-6 group-hover:-translate-y-0.5">
                  <feature.icon size={26} strokeWidth={2.4} />
                </ContractorBadge>
                <h3 className="font-display text-2xl font-extrabold uppercase tracking-[0.015em] text-slate-900 mb-2.5">
                  {feature.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8.5 FAQS (when present) */}
      {faqs.length > 0 && (
        <section className="py-24 bg-slate-50 border-t border-slate-200">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
                <span className="w-6 h-[2px] bg-primary" />
                Common Questions
                <span className="w-6 h-[2px] bg-primary" />
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-[6px] border border-slate-200 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-display font-bold text-slate-900 hover:bg-slate-50 transition-colors"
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
                      <div className="px-6 pb-5 pt-0 text-slate-600 leading-relaxed border-t border-slate-100">
                        <p className="pt-4">{faq.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 9. CTA BANNER */}
      <section className="py-20 bg-primary text-primary-foreground text-center px-4 relative overflow-hidden">
        <div className="container mx-auto relative z-10 flex flex-col items-center">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-6 max-w-3xl leading-tight text-primary-foreground">
            {data.copy.ctaHeadline}
          </h2>
          <p className="text-primary-foreground/85 text-lg md:text-xl mb-10 max-w-2xl">
            {data.copy.ctaSubtext}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/contact">
              <Button
                size="lg"
                className="bg-white text-slate-900 hover:bg-slate-100 border border-slate-900/15 rounded-[4px] text-lg h-14 px-10 font-bold shadow-md"
              >
                Get a Free Quote
                <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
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

export default Index;
