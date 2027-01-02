import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, ArrowRight, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData } from "@/lib/siteData";

const ServiceAreas = () => {
  const data = getSiteData();
  const navigate = useNavigate();
  const areas = data.serviceAreas || [];
  const mapSrc = `https://maps.google.com/maps?q=${data.mapQueryEncoded}&t=&z=9&ie=UTF8&iwloc=&output=embed`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${data.tradeDisplay} Service Areas | ${data.businessName}`,
    about: { "@type": "LocalBusiness", name: data.businessName },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: areas.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${data.tradeDisplay} in ${a.name}, ${data.state}`,
      })),
    },
  };

  return (
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`Service Areas | ${data.businessName} serving ${data.city} & Nearby`}
        description={`${data.businessName} provides ${data.tradeLower} services in ${areas
          .slice(0, 5)
          .map((a) => a.name)
          .join(", ")} and nearby communities. Call ${data.phone} for a free estimate.`}
        canonicalPath="/service-areas"
        jsonLd={jsonLd}
      />

      <section className="bg-[#0f172a] text-white pt-16 pb-20 border-b-4 border-primary">
        <div className="container mx-auto px-4 text-center">
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-sm font-medium text-slate-300 mb-6">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight size={14} className="text-slate-500" />
            <span className="text-white font-semibold">Service Areas</span>
          </nav>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6">
            <span style={{ color: "hsl(var(--primary-light))" }}>{data.tradeDisplay}</span> Service Areas
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {data.businessName} is based in {data.location} and serves homeowners and businesses across the surrounding communities.
          </p>

          {areas.length > 0 && (
            <div className="mt-8 max-w-md mx-auto text-left">
              <label htmlFor="area-select" className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-300 mb-2">
                Find your city
              </label>
              <select
                id="area-select"
                defaultValue=""
                onChange={(e) => e.target.value && navigate(`/service-areas/${e.target.value}`)}
                className="w-full h-12 px-4 rounded-[3px] bg-white text-slate-900 font-semibold text-base border-2 border-primary"
              >
                <option value="" disabled>
                  Select your city…
                </option>
                {areas.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}, {data.state}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 grid lg:grid-cols-5 gap-10 items-start">
          <div className="lg:col-span-3">
            <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-6">
              Where we work
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {areas.map((a) => (
                <Link
                  key={a.slug}
                  to={`/service-areas/${a.slug}`}
                  className="group flex items-center justify-between gap-3 border border-slate-200 border-l-4 border-l-primary rounded-[3px] px-5 py-4 hover:border-primary hover:shadow-md transition-all bg-white"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <MapPin size={18} className="text-primary shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-display font-extrabold uppercase tracking-[0.03em] text-slate-900 truncate">
                        {a.name}, {data.state}
                      </span>
                      <span className="block text-sm text-slate-500">{data.tradeDisplay} services</span>
                    </span>
                  </span>
                  <ArrowRight size={16} className="text-slate-400 group-hover:text-primary shrink-0" />
                </Link>
              ))}
            </div>
            <p className="mt-8 text-slate-600 leading-relaxed">
              Don&apos;t see your city? We regularly travel beyond these areas for the right project. Call{" "}
              <a href={`tel:${data.phoneRaw}`} className="font-bold text-primary hover:underline">{data.phone}</a> and we&apos;ll let you know.
            </p>
          </div>

          <div className="lg:col-span-2 lg:sticky lg:top-28">
            <div className="rounded-[3px] overflow-hidden border-2 border-slate-200 bg-slate-100">
              <iframe
                title={`Map of ${data.businessName} service area`}
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-[380px] border-0"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary text-primary-foreground text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-4 text-primary-foreground">
            {data.copy.ctaHeadline}
          </h2>
          <p className="text-primary-foreground/85 text-lg mb-8">{data.copy.ctaSubtext}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/contact">
              <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 rounded-[4px] h-14 px-10 font-bold">
                Get Free Quote <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
            <a href={`tel:${data.phoneRaw}`}>
              <Button size="lg" variant="outline" className="rounded-[4px] h-14 px-10 font-bold border-2 border-white/70 bg-transparent text-white hover:bg-white/10">
                <Phone size={18} className="mr-2" /> {data.phone}
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServiceAreas;
