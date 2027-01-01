import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Star, X, ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getSiteData, handleImgFallback } from "@/lib/siteData";
import { GoogleLogo, GoogleReviewsGrid } from "@/components/GoogleReviewsGrid";

const Gallery = () => {
  const data = getSiteData();
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const images = Array.from(
    new Set([
      ...data.media.galleryImages,
      data.media.heroImage,
      data.media.aboutImage,
      ...data.media.serviceImages,
    ].filter(Boolean))
  ).slice(0, 9);

  return (
    <div className="flex flex-col w-full bg-white">
      <SEO
        title={`Project Gallery | ${data.businessName} in ${data.city}`}
        description={`View our portfolio of completed ${data.tradeLower} projects in ${data.location}. See the quality of ${data.businessName}'s workmanship firsthand.`}
        canonicalPath="/gallery"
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
            <span className="text-white font-semibold">Gallery</span>
          </nav>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6">
            Our{" "}
            <span style={{ color: "hsl(var(--primary-light))" }}>Work</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Browse through recent {data.tradeLower} projects by {data.businessName} across {data.location}.
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-24 bg-primary-soft">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((img, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setLightboxImg(img)}
                className="rounded-[6px] border border-slate-200 overflow-hidden group relative cursor-pointer h-72 w-full text-left focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <div className="absolute inset-0 bg-[#0f172a]/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                <img
                  src={img}
                  alt={`${data.businessName} project ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-5 right-5 text-white bg-white/15 hover:bg-white/25 rounded-[3px] p-2.5 transition-colors"
            aria-label="Close photo preview"
          >
            <X size={24} />
          </button>
          <img
            src={lightboxImg}
            alt={data.businessName}
            onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
            className="max-w-full max-h-[85vh] rounded-[6px] border border-white/10 shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* GOOGLE REVIEWS */}
      <section className="py-24 bg-slate-100 contractor-stripe border-t border-slate-200">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
              Real Reviews from Real Clients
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

          <div className="text-center">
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
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-6 text-primary-foreground">
            Inspired by Our Work?
          </h2>
          <p className="text-primary-foreground/85 text-lg mb-10">
            Let&apos;s make your {data.city} project our next success story.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/contact">
              <Button
                size="lg"
                className="bg-white text-slate-900 hover:bg-slate-100 border border-slate-900/15 rounded-[4px] text-lg h-14 px-10 font-bold"
              >
                Get Your Free Quote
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

export default Gallery;
