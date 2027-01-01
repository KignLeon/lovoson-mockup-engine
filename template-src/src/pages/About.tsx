import { Link } from "react-router-dom";
import { ChevronRight, ShieldCheck, Star, Wrench, Users, ArrowRight, Phone, MapPin, Clock, CheckCircle2, ClipboardList, Hammer, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback, slugifyService } from "@/lib/siteData";
import { GoogleReviewsGrid, GoogleLogo } from "@/components/GoogleReviewsGrid";
import { ContractorBadge } from "@/components/ContractorBadge";

const About = () => {
  const data = getSiteData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const areaList = Array.from(new Set([data.city, ...data.areas].filter(Boolean)));
  const faqs = data.faqs && data.faqs.length > 0 ? data.faqs : [];
  const mapSrc = `https://maps.google.com/maps?q=${data.mapQueryEncoded}&t=&z=10&ie=UTF8&iwloc=&output=embed`;

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${data.businessName}`,
    description: `${data.businessName} is a ${data.tradeLower} company serving ${data.location}.`,
    about: data.canonicalUrl ? { "@id": `${data.canonicalUrl.replace(/\/+$/, "")}#business` } : { "@type": "LocalBusiness", name: data.businessName },
  };

  return (
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`About ${data.businessName} | ${data.city}'s Trusted ${data.tradeDisplay} Experts`}
        description={`Learn about ${data.businessName}, our mission, values, and why we are a top choice for ${data.tradeLower} services in ${data.location}.`}
        canonicalPath="/about"
        jsonLd={aboutJsonLd}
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
            <span className="text-white font-semibold">About Us</span>
          </nav>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6">
            About{" "}
            <span style={{ color: "hsl(var(--primary-light))" }}>
              {data.businessName}
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Providing reliable {data.tradeLower} services across {data.location} with over {data.yearsExp} years of experience and a commitment to quality workmanship.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="hidden sm:block absolute -bottom-4 -right-4 w-full h-full bg-slate-100 border border-slate-200 rounded-[6px] z-0" />
              <img
                src={data.media.aboutImage}
                alt={`${data.businessName} story`}
                loading="lazy"
                decoding="async"
                onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                className="relative z-10 w-full h-[460px] sm:h-[540px] object-cover rounded-[3px] border border-slate-200 shadow-md"
              />
            </div>

            <div>
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
                <span className="w-6 h-[2px] bg-primary" />
                Our Story
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-6 tracking-tight">
                Built on Trust, <br />Driven by Quality.
              </h2>
              <div className="space-y-6 text-lg text-slate-600 mb-8 leading-relaxed">
                <p>{data.copy.aboutParagraph1}</p>
                <p>{data.copy.aboutParagraph2}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-[4px] border border-slate-200">
                  <ShieldCheck size={20} className="text-primary shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">Licensed &amp; Insured</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-[4px] border border-slate-200">
                  <Wrench size={20} className="text-primary shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">Expert Craftsmanship</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-[4px] border border-slate-200">
                  <Star size={20} className="text-primary shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">{data.rating}-Star Rated</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-[4px] border border-slate-200">
                  <Users size={20} className="text-primary shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">Local {data.city} Team</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { n: `${data.yearsExp}+`, l: "Years Experience" },
            { n: data.rating, l: "Google Rating" },
            { n: data.reviewCount > 0 ? `${data.reviewCount}+` : "100%", l: data.reviewCount > 0 ? "Google Reviews" : "Satisfaction Focus" },
            { n: `${areaList.length}+`, l: "Areas Served" },
          ].map((s) => (
            <div key={s.l}>
              <div className="font-display text-4xl md:text-5xl font-extrabold leading-none">{s.n}</div>
              <div className="text-xs font-bold uppercase tracking-[0.14em] mt-2 opacity-90">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* What we do */}
      <section className="py-24 bg-primary-soft">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mb-12">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
              <span className="w-6 h-[2px] bg-primary" />
              What We Do
            </div>
            <h2 className="font-display text-3xl md:text-5xl font-extrabold uppercase text-slate-900 mb-4">
              {data.tradeDisplay} Services in {data.city}
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">{data.copy.servicesIntro}</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.services.map((service) => (
              <Link
                key={service.slug || service.title}
                to={`/services/${service.slug || slugifyService(service.title)}`}
                className="group flex gap-4 p-5 rounded-[3px] border border-slate-200 bg-slate-50 hover:bg-white hover:border-primary transition-colors"
              >
                <CheckCircle2 size={22} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-xl font-extrabold uppercase text-slate-900 group-hover:text-primary transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed line-clamp-3">{service.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="py-24 bg-[#0f172a] border-t-4 border-primary">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
              <span className="w-6 h-[2px] bg-primary" />
              How We Work
              <span className="w-6 h-[2px] bg-primary" />
            </div>
            <h2 className="font-display text-3xl md:text-5xl font-extrabold uppercase text-white">
              Simple From First Call To Final Walkthrough
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: ClipboardList, n: "01", t: "Free Estimate", d: `Call ${data.phone} or send the quote form. We look at the job and give you a clear written price before anything starts.` },
              { icon: Hammer, n: "02", t: "Quality Work", d: `A local ${data.tradeLower} crew does the job right, protects your property, and keeps you updated along the way.` },
              { icon: ThumbsUp, n: "03", t: "Clean Finish", d: "We clean up, walk the finished job with you, and make sure you are happy before we call it done." },
            ].map((s) => (
              <div key={s.n} className="bg-white border border-slate-200 border-t-4 border-t-primary rounded-[3px] p-7">
                <div className="flex items-center justify-between mb-5">
                  <ContractorBadge variant="dark" size="md">
                    <s.icon size={22} strokeWidth={2.4} />
                  </ContractorBadge>
                  <span className="font-display text-5xl font-extrabold text-slate-200">{s.n}</span>
                </div>
                <h3 className="font-display text-2xl font-extrabold uppercase text-slate-900 mb-2">{s.t}</h3>
                <p className="text-slate-600 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Area */}
      <section className="py-24 bg-white contractor-stripe border-t border-slate-200">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-stretch">
            <div className="flex flex-col">
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
                <span className="w-6 h-[2px] bg-primary" />
                Service Area
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-extrabold uppercase text-slate-900 mb-4">
                Proudly Serving {data.city} &amp; Nearby
              </h2>
              <p className="text-lg text-slate-600 leading-relaxed mb-6">
                {data.businessName} works with homeowners and businesses across {data.location} and the surrounding communities. Not sure if we cover your address? Give us a call and we will let you know right away.
              </p>
              <div className="flex flex-wrap gap-2.5 mb-8">
                {areaList.map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-1.5 rounded-[3px] border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-bold text-slate-800"
                  >
                    <MapPin size={14} className="text-primary shrink-0" />
                    {area}
                  </span>
                ))}
              </div>
              <div className="grid sm:grid-cols-2 gap-4 mt-auto">
                <div className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-200 rounded-[3px]">
                  <MapPin size={20} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Based In</div>
                    <div className="font-semibold text-slate-900 text-sm">{data.address || data.location}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-200 rounded-[3px]">
                  <Clock size={20} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Hours</div>
                    <div className="font-semibold text-slate-900 text-sm">{data.hours}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="min-h-[420px] rounded-[3px] overflow-hidden border border-slate-200 shadow-[6px_6px_0px_hsl(var(--primary))]">
              <iframe
                src={mapSrc}
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: 420 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${data.businessName} service area map`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-primary-soft border-t border-slate-200">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
            <span className="w-6 h-[2px] bg-primary" />
            Core Values
            <span className="w-6 h-[2px] bg-primary" />
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-14">
            What Drives Us
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                number: "01",
                title: "Quality Workmanship",
                desc: "We never cut corners. Every job is completed cleanly and built to last.",
              },
              {
                number: "02",
                title: "Customer First",
                desc: "Your satisfaction comes first. We answer fast, communicate clearly, and show up on time.",
              },
              {
                number: "03",
                title: "Honest Pricing",
                desc: "Transparent written quotes with zero hidden fees or surprise charges.",
              },
              {
                number: "04",
                title: "Community Focus",
                desc: `Proudly serving homeowners and businesses across ${data.city} and nearby areas.`,
              },
            ].map((val) => (
              <div
                key={val.number}
                className="bg-white p-7 rounded-[6px] border border-slate-200 border-t-4 border-t-primary text-left hover:shadow-md transition-shadow"
              >
                <span className="font-display text-3xl font-extrabold text-slate-200 block mb-3">
                  {val.number}
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                  {val.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      {data.reviews && data.reviews.length > 0 && (
        <section className="py-24 bg-slate-100 contractor-stripe border-t border-slate-200">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <div className="flex items-center justify-center gap-3 mb-4">
                <GoogleLogo className="w-7 h-7" />
                <span className="font-display text-3xl font-extrabold text-slate-900">{data.rating}</span>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={18} className="fill-[#f59e0b] text-[#f59e0b]" />
                  ))}
                </div>
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-extrabold uppercase text-slate-900">
                What {data.city} Customers Say
              </h2>
            </div>
            <div className="max-w-6xl mx-auto">
              <GoogleReviewsGrid reviews={data.reviews} />
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="py-24 bg-primary-soft border-t border-slate-200">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="font-display text-3xl md:text-5xl font-extrabold uppercase text-slate-900 text-center mb-10">
              Common Questions
            </h2>
            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="bg-white border border-slate-200 rounded-[3px] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-display text-lg font-bold text-slate-900 hover:bg-slate-50"
                    >
                      <span>{faq.q}</span>
                      <ChevronRight size={20} className={`text-primary shrink-0 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                    </button>
                    {isOpen && <p className="px-6 pb-5 pt-4 text-slate-600 leading-relaxed border-t border-slate-100">{faq.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-6 text-primary-foreground">
            Ready to Work Together?
          </h2>
          <p className="text-primary-foreground/85 text-lg mb-10">
            Reach out to {data.businessName} today for a fast, straightforward estimate in {data.location}.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/contact">
              <Button
                size="lg"
                className="bg-white text-slate-900 hover:bg-slate-100 border border-slate-900/15 rounded-[4px] text-lg h-14 px-10 font-bold"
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

export default About;
