import { Link, Navigate, useParams } from "react-router-dom";
import { ChevronRight, ArrowRight, Phone, MapPin, CheckCircle2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback, slugifyService } from "@/lib/siteData";

const ServiceAreaDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const data = getSiteData();
  const areas = data.serviceAreas || [];
  const area = areas.find((a) => a.slug === slug);

  if (!area) return <Navigate to="/service-areas" replace />;

  const nearby = areas.filter((a) => a.slug !== area.slug).slice(0, 8);
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(`${area.name}, ${data.state}`)}&t=&z=11&ie=UTF8&iwloc=&output=embed`;
  const base = data.canonicalUrl ? data.canonicalUrl.replace(/\/+$/, "") : "";
  const abs = (p: string) => (base ? `${base}${p}` : p);
  const isHome = area.name.toLowerCase() === data.city.toLowerCase();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${data.tradeDisplay} in ${area.name}, ${data.state}`,
      serviceType: data.tradeDisplay,
      provider: base ? { "@id": `${base}#business` } : { "@type": "LocalBusiness", name: data.businessName },
      areaServed: { "@type": "City", name: `${area.name}, ${data.state}` },
      url: abs(`/service-areas/${area.slug}`),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs("/") === "/" ? base : abs("") },
        { "@type": "ListItem", position: 2, name: "Service Areas", item: abs("/service-areas") },
        { "@type": "ListItem", position: 3, name: area.name, item: abs(`/service-areas/${area.slug}`) },
      ],
    },
  ];

  const reasons = [
    data.yearsExp > 0 ? `${data.yearsExp}+ years of ${data.tradeLower} experience` : `Experienced ${data.tradeLower} crew`,
    data.reviewCount > 0 ? `${data.rating}-star rating from ${data.reviewCount} Google reviews` : "Highly rated by local customers",
    "Free, no-pressure estimates",
    "Clear pricing before any work starts",
    "Clean jobsites and respectful crews",
  ];

  return (
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`${data.tradeDisplay} in ${area.name}, ${data.state} | ${data.businessName}`}
        description={`Looking for ${data.tradeLower} in ${area.name}, ${data.state}? ${data.businessName} offers ${data.services
          .slice(0, 3)
          .map((s) => s.title.toLowerCase())
          .join(", ")} and more. Call ${data.phone} for a free estimate.`}
        canonicalPath={`/service-areas/${area.slug}`}
        jsonLd={jsonLd}
      />

      <section className="relative bg-[#0f172a] text-white py-14 lg:py-20 border-b-4 border-primary">
        <div className="absolute inset-0 z-0">
          <img src={data.media.heroImage} alt="" className="w-full h-full object-cover opacity-25" onError={(e) => handleImgFallback(e, data.media.fallbackImage)} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a] via-[#0f172a]/90 to-[#0f172a]/60" />
        </div>
        <div className="container mx-auto px-4 relative z-10 max-w-4xl">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-300 mb-6">
            <Link to="/" className="hover:text-white">Home</Link>
            <ChevronRight size={14} className="text-slate-500" />
            <Link to="/service-areas" className="hover:text-white">Service Areas</Link>
            <ChevronRight size={14} className="text-slate-500" />
            <span className="text-white font-semibold">{area.name}</span>
          </nav>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-primary-foreground/80 mb-4">
            <MapPin size={14} /> {area.name}, {data.state}
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-5">
            {data.tradeDisplay} in{" "}
            <span style={{ color: "hsl(var(--primary-light))" }}>
              {area.name}, {data.state}
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl leading-relaxed mb-8">
            {isHome
              ? `${data.businessName} is based right here in ${area.name}. Call us for fast, honest ${data.tradeLower} from a local crew you can trust.`
              : `${data.businessName} serves ${area.name} and the surrounding area with dependable ${data.tradeLower}, clear pricing and a crew that shows up when we say we will.`}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a href={`tel:${data.phoneRaw}`}>
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary-deep rounded-[3px] h-14 px-8 font-bold w-full sm:w-auto">
                <Phone size={18} className="mr-2" /> Call {data.phone}
              </Button>
            </a>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="rounded-[3px] h-14 px-8 font-bold border-2 border-white/70 bg-transparent text-white hover:bg-white/10 w-full sm:w-auto">
                Get Free Quote <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-3">
            {data.tradeDisplay} services we offer in {area.name}
          </h2>
          <p className="text-slate-600 mb-10 max-w-2xl">
            Every service below is available to {area.name} homeowners and businesses. Tap one to see what&apos;s included.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.services.map((service, i) => {
              const sSlug = service.slug || slugifyService(service.title);
              return (
                <Link
                  key={sSlug}
                  to={`/services/${sSlug}`}
                  className="group border border-slate-200 rounded-[3px] overflow-hidden hover:border-primary hover:shadow-lg transition-all bg-white flex flex-col"
                >
                  <div className="h-44 overflow-hidden">
                    <img
                      src={data.media.serviceImages[i] || service.image}
                      alt={`${service.title} in ${area.name}, ${data.state}`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                    />
                  </div>
                  <div className="p-5 flex-1">
                    <h3 className="font-display text-xl font-extrabold text-slate-900 mb-2">
                      {service.title} in {area.name}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{service.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-6">
              Why {area.name} chooses {data.businessName}
            </h2>
            <ul className="space-y-4 mb-8">
              {reasons.map((r) => (
                <li key={r} className="flex items-start gap-3 text-slate-700 font-medium">
                  <CheckCircle2 size={22} className="text-primary shrink-0 mt-0.5" />
                  {r}
                </li>
              ))}
            </ul>
            {data.reviewCount > 0 && (
              <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-[3px] px-4 py-2.5 font-bold text-slate-800">
                <Star size={18} className="fill-[#f59e0b] text-[#f59e0b]" />
                {data.rating} on Google ({data.reviewCount} reviews)
              </div>
            )}
          </div>
          <div className="rounded-[3px] overflow-hidden border-2 border-slate-200 bg-slate-100">
            <iframe
              title={`Map of ${area.name}, ${data.state}`}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-[360px] border-0"
            />
          </div>
        </div>
      </section>

      {nearby.length > 0 && (
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 text-center max-w-4xl">
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-slate-900 mb-6">
              Also serving nearby
            </h2>
            <div className="flex flex-wrap justify-center gap-2.5">
              {nearby.map((a) => (
                <Link
                  key={a.slug}
                  to={`/service-areas/${a.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-[3px] border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-primary hover:text-primary transition-colors"
                >
                  <MapPin size={14} className="text-primary shrink-0" />
                  {a.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-16 bg-primary text-primary-foreground text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-4 text-primary-foreground">
            Need {data.tradeLower} in {area.name}?
          </h2>
          <p className="text-primary-foreground/85 text-lg mb-8">
            Call {data.businessName} or request a free estimate online.
          </p>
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

export default ServiceAreaDetail;
