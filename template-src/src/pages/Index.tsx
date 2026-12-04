import { useState } from "react";
import { Check, Star, Shield, Wrench, ThumbsUp, DollarSign, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback } from "@/lib/siteData";
import { GoogleLogo, GoogleFiveStarBadge, GoogleReviewsGrid } from "@/components/GoogleReviewsGrid";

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

  return (
    <div className="flex flex-col w-full">
      <SEO
        title={`${data.businessName} | Professional ${data.tradeDisplay} Services in ${data.city}`}
        description={`${data.businessName} delivers premium ${data.tradeLower} services for ${data.location} homes and businesses. Quality workmanship, honest pricing, and results you can trust.`}
      />

      {/* 1. HERO */}
      <section className="relative w-full min-h-[85vh] flex items-center pt-10 pb-24 lg:py-16">
        <div className="absolute inset-0 z-0">
          <img
            src={data.media.heroImage}
            alt={`${data.businessName} ${data.tradeLower} in ${data.location}`}
            onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/70" />
        </div>

        <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-start text-white">
            <a
              href={data.googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/25 px-5 py-2.5 mb-6 shadow-lg backdrop-blur-sm transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <GoogleLogo className="w-5 h-5" />
                <span className="text-white font-semibold text-sm">Google</span>
              </div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={14} className="fill-[#f59e0b] text-[#f59e0b]" />
                ))}
              </div>
              <span className="text-white/95 text-sm font-medium">
                {data.rating} Rating{data.reviewCount > 0 ? ` (${data.reviewCount} Reviews)` : ""}
              </span>
            </a>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] mb-6">
              Professional
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#60a5fa] to-[#3b82f6]">
                {data.tradeDisplay} Services.
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-200 mb-8 max-w-2xl leading-relaxed">
              {data.businessName} delivers premium {data.tradeLower} services for {data.location} homes and businesses. {data.copy.heroSubheadline}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mb-8">
              <Link to="/contact" className="w-full sm:w-auto">
                <Button size="lg" className="btn-gradient rounded-xl text-base h-14 px-8 w-full sm:w-auto font-semibold">
                  Get Free Quote ⚡
                </Button>
              </Link>
              <a href={`tel:${data.phoneRaw}`} className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-xl text-base h-14 px-8 bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white font-semibold"
                >
                  Call {data.phone}
                </Button>
              </a>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-200">
              <span className="flex items-center gap-1.5">
                <Check size={16} className="text-primary-light" /> Licensed &amp; Insured
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={16} className="text-primary-light" /> Free Estimates
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={16} className="text-primary-light" /> {data.rating}-Star Rated
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-card rounded-2xl p-6 md:p-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary-light" />
              <h3 className="text-2xl font-extrabold text-slate-900 mb-1.5">Get a Free Quote ⚡</h3>
              <p className="text-slate-600 mb-6 text-sm">
                Tell {data.businessName} about your project and get a fast response.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Full Name</label>
                    <input
                      required
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white text-slate-900"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Phone</label>
                    <input
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white text-slate-900"
                      placeholder={data.phone}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Email</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white text-slate-900"
                    placeholder="john@example.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Service Needed</label>
                  <select
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white text-slate-700"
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
                  <label className="text-sm font-medium text-slate-700">Project Details</label>
                  <textarea
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    rows={3}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white text-slate-900 resize-none"
                    placeholder="Briefly describe what you need help with..."
                  />
                </div>

                {submitted ? (
                  <div className="p-3.5 bg-green-50 text-green-800 rounded-lg text-sm font-medium text-center border border-green-200">
                    Quote request received! On your live site, {data.businessName} gets an instant notification and the homeowner receives an automatic SMS reply within seconds.
                  </div>
                ) : (
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full btn-gradient rounded-xl h-12 text-base font-semibold mt-2"
                  >
                    {submitting ? "Sending..." : "Get My Free Quote ⚡"}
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
      <section className="py-10 bg-white relative z-20 -mt-10 mx-4 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 max-w-7xl lg:mx-auto">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:divide-x divide-slate-100">
            <div className="flex flex-col items-center text-center px-4">
              <span className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-1">
                {data.yearsExp}+
              </span>
              <span className="text-sm font-medium text-slate-500">Years Experience</span>
            </div>
            <div className="flex flex-col items-center text-center px-4">
              <span className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-1 flex items-center gap-1">
                {data.rating}
                <Star className="fill-[#f59e0b] text-[#f59e0b]" size={24} />
              </span>
              <span className="text-sm font-medium text-slate-500">Google Rating</span>
            </div>
            <div className="flex flex-col items-center text-center px-4">
              <span className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-1">
                {reviewStatNumber}
              </span>
              <span className="text-sm font-medium text-slate-500">{reviewStatLabel}</span>
            </div>
            <div className="flex flex-col items-center text-center px-4">
              <span className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-1">100%</span>
              <span className="text-sm font-medium text-slate-500">Satisfaction Focus</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT PREVIEW */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute -inset-4 bg-primary/5 rounded-[2rem] transform -rotate-3 z-0" />
              <img
                src={data.media.aboutImage}
                alt={`About ${data.businessName}`}
                onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                className="relative z-10 w-full h-[440px] sm:h-[500px] object-cover rounded-2xl shadow-xl"
              />
              <div className="absolute -bottom-6 right-2 sm:-right-6 glass-card p-5 sm:p-6 rounded-xl z-20 max-w-[210px] shadow-lg">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-primary/10 p-2 rounded-full text-primary">
                    <Shield size={22} />
                  </div>
                  <span className="font-bold text-slate-900 text-lg">Trusted</span>
                </div>
                <p className="text-xs text-slate-600 font-medium">
                  Dedicated local {data.tradeLower} professionals serving {data.city}.
                </p>
              </div>
            </div>

            <div>
              <div className="section-tag mb-6">About Us</div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
                {data.city}&apos;s Trusted <br className="hidden md:block" />
                <span className="text-gradient">{data.tradeDisplay} Experts</span>
              </h2>
              <div className="space-y-4 text-lg text-slate-600 mb-8 leading-relaxed">
                <p>{data.copy.aboutParagraph1}</p>
                <p>{data.copy.aboutParagraph2}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Shield size={20} className="text-primary shrink-0" />
                  <span className="font-semibold text-slate-800 text-sm">Licensed &amp; Insured</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Wrench size={20} className="text-primary shrink-0" />
                  <span className="font-semibold text-slate-800 text-sm">Expert Craftsmanship</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <DollarSign size={20} className="text-primary shrink-0" />
                  <span className="font-semibold text-slate-800 text-sm">Free Estimates</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Star size={20} className="text-primary shrink-0" />
                  <span className="font-semibold text-slate-800 text-sm">{data.rating}-Star Rated</span>
                </div>
              </div>

              <Link to="/about">
                <Button className="btn-gradient rounded-xl px-8 h-12 text-base font-semibold group">
                  Learn More About Us
                  <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="w-full overflow-hidden leading-none">
        <svg
          className="relative block w-full h-[60px]"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118,130.85,121.75,199.15,110.15,241.7,102.94,282.72,81.42,321.39,56.44Z"
            fill="#f8fafc"
          />
        </svg>
      </div>

      {/* 4. SERVICES PREVIEW */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="section-tag mb-4">Our Services</div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
              Professional <span className="text-gradient">Solutions</span>
            </h2>
            <p className="text-lg text-slate-600">{data.copy.servicesIntro}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {featuredServices.map((service, i) => (
              <div
                key={i}
                className="glass-card rounded-2xl overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
              >
                <div className="h-56 overflow-hidden">
                  <img
                    src={data.media.serviceImages[i] || service.image}
                    alt={`${service.title} by ${data.businessName}`}
                    onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-8 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{service.title}</h3>
                  <p className="text-slate-600 mb-6 flex-1 leading-relaxed">{service.desc}</p>
                  <Link
                    to="/services"
                    className="inline-flex items-center font-semibold text-primary hover:text-primary-deep transition-colors"
                  >
                    Learn more <ArrowRight size={16} className="ml-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link to="/services">
              <Button
                variant="outline"
                className="rounded-xl px-8 h-12 text-base font-semibold border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                View All Services &rarr;
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. GALLERY PREVIEW */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="section-tag mb-4">Our Projects</div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                Project <span className="text-gradient">Gallery</span>
              </h2>
            </div>
            <Link to="/gallery">
              <Button
                variant="outline"
                className="rounded-xl px-6 h-11 text-sm font-semibold border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                View Full Gallery &rarr;
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryPreview.map((img, i) => (
              <Link
                key={i}
                to="/gallery"
                className={`rounded-xl overflow-hidden group relative block ${
                  i === 0 || i === 3 ? "md:col-span-2 md:row-span-2 min-h-[220px] md:min-h-[340px]" : "min-h-[160px]"
                }`}
              >
                <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-center justify-center">
                  <div className="bg-white/90 backdrop-blur-sm p-3 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <ArrowRight size={20} className="text-primary" />
                  </div>
                </div>
                <img
                  src={img}
                  alt={`${data.businessName} project ${i + 1}`}
                  onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                  className="w-full h-full object-cover aspect-square md:aspect-auto group-hover:scale-105 transition-transform duration-700"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS / GOOGLE REVIEWS */}
      <section className="py-24 bg-slate-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="section-tag mb-4">Real Reviews</div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-5">
              What Our Customers <span className="text-gradient">Say</span>
            </h2>
            <p className="text-lg text-slate-600 mb-6">
              See what {data.city} homeowners are saying about {data.businessName} on Google.
            </p>

            <div className="flex flex-col items-center justify-center gap-2">
              <div className="flex items-center gap-3">
                <span className="text-4xl font-extrabold text-slate-900">{data.rating}</span>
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
                className="rounded-xl px-6 h-11 text-sm font-semibold border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                See All Reviews on Google &rarr;
              </Button>
            </a>
          </div>

          {/* 7. REVIEW CTA */}
          <div className="max-w-4xl mx-auto glass-card rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 border-primary/10 bg-gradient-to-r from-white to-primary/5">
            <div className="text-center md:text-left">
              <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Loved Our Work? Tell Us!</h3>
              <p className="text-slate-600">
                Your feedback helps {data.businessName} continue providing 5-star service across {data.city}.
              </p>
            </div>
            <div className="flex flex-col items-center gap-4 shrink-0">
              <GoogleFiveStarBadge rating={data.rating} reviewCount={data.reviewCount} />
              <Button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-review-modal"))}
                className="btn-gradient rounded-xl px-8 h-12 text-base font-semibold w-full"
              >
                Leave a Review ⚡
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE US */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 text-center">
          <div className="section-tag mb-4">Why Choose Us</div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-16">
            Why {data.city} Trusts <span className="text-gradient">{data.businessName}</span>
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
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
                className="flex flex-col items-center text-center p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/20 hover:bg-primary/5 transition-colors group"
              >
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon size={32} className="text-primary" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. CTA BANNER */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary-deep text-white text-center px-4 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 mix-blend-overlay bg-cover bg-center"
          style={{ backgroundImage: `url('${data.media.heroImage}')` }}
        />
        <div className="container mx-auto relative z-10 flex flex-col items-center">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6 max-w-3xl leading-tight">
            {data.copy.ctaHeadline}
          </h2>
          <p className="text-blue-100 text-lg md:text-xl mb-10 max-w-2xl">
            {data.copy.ctaSubtext}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/contact">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-slate-50 rounded-xl text-lg h-14 px-10 font-bold shadow-xl shadow-black/10"
              >
                Get a Free Quote ⚡
              </Button>
            </Link>
            <a href={`tel:${data.phoneRaw}`}>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-white/40 text-white hover:bg-white/10 hover:text-white rounded-xl text-lg h-14 px-8 font-bold"
              >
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
