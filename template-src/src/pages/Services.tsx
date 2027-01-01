import { Link } from "react-router-dom";
import { ChevronRight, ArrowRight, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback, slugifyService } from "@/lib/siteData";

const Services = () => {
  const data = getSiteData();

  return (
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`Our Services | ${data.businessName} in ${data.city}`}
        description={`Explore our full range of ${data.tradeLower} services in ${data.location}. ${data.businessName} delivers reliable workmanship and clear pricing.`}
        canonicalPath="/services"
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
            <span className="text-white font-semibold">Services</span>
          </nav>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6">
            Our{" "}
            <span style={{ color: "hsl(var(--primary-light))" }}>
              {data.tradeDisplay} Services
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {data.copy.servicesIntro}
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 bg-slate-100 contractor-stripe">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.services.map((service, i) => {
              const serviceSlug = service.slug || slugifyService(service.title);
              const detailPath = `/services/${serviceSlug}`;
              return (
                <article
                  key={serviceSlug}
                  className="bg-white rounded-[3px] border border-slate-200 overflow-hidden group hover:border-primary hover:shadow-lg transition-all duration-300 flex flex-col"
                >
                  <Link to={detailPath} className="h-60 overflow-hidden relative block">
                    <img
                      src={data.media.serviceImages[i] || service.image}
                      alt={`${service.title} by ${data.businessName}`}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </Link>
                  <div className="p-7 flex-1 flex flex-col border-t-2 border-slate-100 group-hover:border-primary transition-colors">
                    <Link to={detailPath}>
                      <h2 className="font-display text-2xl font-extrabold uppercase tracking-[0.015em] text-slate-900 mb-2.5 group-hover:text-primary transition-colors">
                        {service.title}
                      </h2>
                    </Link>
                    <p className="text-slate-600 mb-8 flex-1 leading-relaxed">{service.desc}</p>
                    <div className="flex flex-col gap-2.5">
                      <Link to={detailPath}>
                        <Button className="w-full rounded-[3px] h-11 bg-primary hover:bg-primary-deep text-primary-foreground font-display font-extrabold uppercase tracking-[0.05em] text-[15px] transition-colors">
                          View Service Details
                          <ArrowRight size={16} className="ml-2" />
                        </Button>
                      </Link>
                      <Link to={`${detailPath}#quote`}>
                        <Button
                          variant="outline"
                          className="w-full rounded-[3px] h-11 border-2 border-slate-300 text-slate-800 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-colors font-display font-bold uppercase tracking-[0.05em] text-[15px]"
                        >
                          Get a Quote
                        </Button>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Service Areas */}
      {data.areas.length > 0 && (
        <section className="py-16 bg-primary-soft border-t border-slate-200">
          <div className="container mx-auto px-4 text-center max-w-4xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-primary mb-4">
              <span className="w-6 h-[2px] bg-primary" />
              Service Areas
              <span className="w-6 h-[2px] bg-primary" />
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-slate-900 mb-8">
              Proudly Serving {data.location} &amp; Surrounding Communities
            </h2>
            <div className="flex flex-wrap justify-center gap-2.5">
              {data.areas.map((area, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-[3px] border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800"
                >
                  <MapPin size={14} className="text-primary shrink-0" />
                  {area}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-6 text-primary-foreground">
            Need Something Else?
          </h2>
          <p className="text-primary-foreground/85 text-lg mb-10">
            Contact {data.businessName} to discuss your custom {data.tradeLower} project requirements.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/contact">
              <Button
                size="lg"
                className="bg-white text-slate-900 hover:bg-slate-100 border border-slate-900/15 rounded-[4px] text-lg h-14 px-10 font-bold"
              >
                Contact Us Today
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

export default Services;
