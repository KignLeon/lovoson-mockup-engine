import { Link } from "react-router-dom";
import { ChevronRight, Shield, Star, Wrench, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback } from "@/lib/siteData";

const About = () => {
  const data = getSiteData();

  return (
    <div className="flex flex-col w-full">
      <SEO
        title={`About ${data.businessName} | ${data.city}'s Trusted ${data.tradeDisplay} Experts`}
        description={`Learn about ${data.businessName}, our mission, values, and why we are a top choice for ${data.tradeLower} services in ${data.location}.`}
      />

      {/* Hero */}
      <section className="bg-slate-50 pt-16 pb-20 border-b border-slate-200">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-500 mb-6">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900">About Us</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6">
            About <span className="text-gradient">{data.businessName}</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
            Providing premium {data.tradeLower} services across {data.location} with over {data.yearsExp} years of experience and a commitment to excellence.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/10 rounded-2xl transform translate-x-4 translate-y-4" />
              <img
                src={data.media.aboutImage}
                alt={`${data.businessName} story`}
                onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                className="relative z-10 w-full h-[460px] sm:h-[560px] object-cover rounded-2xl shadow-xl"
              />
            </div>

            <div>
              <div className="section-tag mb-6">Our Story</div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-6">
                Built on Trust, <br />Driven by Quality.
              </h2>
              <div className="space-y-6 text-lg text-slate-600 mb-8 leading-relaxed">
                <p>{data.copy.aboutParagraph1}</p>
                <p>{data.copy.aboutParagraph2}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Shield size={20} className="text-primary shrink-0" />
                  <span className="font-semibold text-slate-800 text-sm">Licensed &amp; Insured</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Wrench size={20} className="text-primary shrink-0" />
                  <span className="font-semibold text-slate-800 text-sm">Expert Craftsmanship</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Star size={20} className="text-primary shrink-0" />
                  <span className="font-semibold text-slate-800 text-sm">{data.rating}-Star Rated</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Users size={20} className="text-primary shrink-0" />
                  <span className="font-semibold text-slate-800 text-sm">Local {data.city} Team</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4 text-center">
          <div className="section-tag mb-4">Core Values</div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-16">What Drives Us</h2>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                title: "Quality Workmanship",
                desc: "We never cut corners. Every job is completed cleanly and built to last.",
              },
              {
                title: "Customer First",
                desc: "Your satisfaction comes first. We answer fast, communicate clearly, and show up on time.",
              },
              {
                title: "Honest Pricing",
                desc: "Transparent written quotes with zero hidden fees or surprise charges.",
              },
              {
                title: "Community Focus",
                desc: `Proudly serving homeowners and businesses across ${data.city} and nearby areas.`,
              },
            ].map((val, i) => (
              <div
                key={i}
                className="glass-card p-8 rounded-2xl text-center hover:-translate-y-2 transition-transform duration-300"
              >
                <h3 className="text-xl font-bold text-slate-900 mb-4">{val.title}</h3>
                <p className="text-slate-600 leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary-deep text-white text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6">Ready to Work Together?</h2>
          <p className="text-blue-100 text-lg mb-10">
            Reach out to {data.businessName} today for a fast, straightforward estimate in {data.location}.
          </p>
          <Link to="/contact">
            <Button
              size="lg"
              className="bg-white text-primary hover:bg-slate-50 rounded-xl text-lg h-14 px-10 font-bold"
            >
              Get a Free Quote ⚡
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default About;
