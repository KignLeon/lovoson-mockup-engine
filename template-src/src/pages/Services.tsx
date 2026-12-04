import { Link } from "react-router-dom";
import { ChevronRight, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback } from "@/lib/siteData";

const Services = () => {
  const data = getSiteData();

  return (
    <div className="flex flex-col w-full">
      <SEO
        title={`Our Services | ${data.businessName} in ${data.city}`}
        description={`Explore our full range of ${data.tradeLower} services in ${data.location}. ${data.businessName} delivers reliable workmanship and clear pricing.`}
      />

      {/* Hero */}
      <section className="bg-slate-50 pt-16 pb-20 border-b border-slate-200">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-500 mb-6">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900">Services</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6">
            Our <span className="text-gradient">{data.tradeDisplay} Services</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
            {data.copy.servicesIntro}
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.services.map((service, i) => (
              <div
                key={i}
                className="glass-card rounded-2xl overflow-hidden group hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="h-64 overflow-hidden relative">
                  <div className="absolute inset-0 bg-primary/10 group-hover:bg-transparent transition-colors z-10" />
                  <img
                    src={data.media.serviceImages[i] || service.image}
                    alt={`${service.title} by ${data.businessName}`}
                    onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-8 flex-1 flex flex-col">
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">{service.title}</h3>
                  <p className="text-slate-600 mb-8 flex-1 leading-relaxed">{service.desc}</p>
                  <Link to="/contact">
                    <Button
                      variant="outline"
                      className="w-full rounded-xl h-12 border-primary/20 text-primary hover:bg-primary hover:text-white transition-colors group-hover:border-primary font-semibold"
                    >
                      Get a Quote <ArrowRight size={16} className="ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Areas */}
      {data.areas.length > 0 && (
        <section className="py-16 bg-slate-50 border-t border-slate-200">
          <div className="container mx-auto px-4 text-center max-w-4xl">
            <div className="section-tag mb-4">Service Areas</div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-6">
              Proudly Serving {data.location} &amp; Surrounding Communities
            </h2>
            <div className="flex flex-wrap justify-center gap-2.5">
              {data.areas.map((area, idx) => (
                <span
                  key={idx}
                  className="px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-medium text-slate-700 shadow-sm"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary-deep text-white text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6">Need Something Else?</h2>
          <p className="text-blue-100 text-lg mb-10">
            Contact {data.businessName} to discuss your custom {data.tradeLower} project requirements.
          </p>
          <Link to="/contact">
            <Button
              size="lg"
              className="bg-white text-primary hover:bg-slate-50 rounded-xl text-lg h-14 px-10 font-bold"
            >
              Contact Us Today ⚡
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Services;
