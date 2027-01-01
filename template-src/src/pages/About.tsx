import { Link } from "react-router-dom";
import { ChevronRight, ShieldCheck, Star, Wrench, Users, ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback } from "@/lib/siteData";

const About = () => {
  const data = getSiteData();

  return (
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`About ${data.businessName} | ${data.city}'s Trusted ${data.tradeDisplay} Experts`}
        description={`Learn about ${data.businessName}, our mission, values, and why we are a top choice for ${data.tradeLower} services in ${data.location}.`}
        canonicalPath="/about"
      />

      {/* Hero */}
      <section className="bg-[#0f172a] contractor-grid-bg text-white pt-16 pb-20 border-b-4 border-primary">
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

      {/* Values */}
      <section className="py-24 bg-slate-50 border-t border-slate-200">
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
