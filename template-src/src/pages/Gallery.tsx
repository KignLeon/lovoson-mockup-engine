import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Star, X } from "lucide-react";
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
    <div className="flex flex-col w-full">
      <SEO
        title={`Project Gallery | ${data.businessName} in ${data.city}`}
        description={`View our portfolio of completed ${data.tradeLower} projects in ${data.location}. See the quality of ${data.businessName}'s workmanship firsthand.`}
      />

      {/* Hero */}
      <section className="bg-slate-50 pt-16 pb-20 border-b border-slate-200">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-500 mb-6">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900">Gallery</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6">
            Our <span className="text-gradient">Work</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
            Browse through recent {data.tradeLower} projects by {data.businessName} across {data.location}.
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((img, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setLightboxImg(img)}
                className="rounded-2xl overflow-hidden group relative cursor-pointer h-72 w-full text-left focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <div className="absolute inset-0 bg-slate-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                <img
                  src={img}
                  alt={`${data.businessName} project ${i + 1}`}
                  onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-5 right-5 text-white bg-white/10 hover:bg-white/20 rounded-full p-2.5 transition-colors"
            aria-label="Close photo preview"
          >
            <X size={24} />
          </button>
          <img
            src={lightboxImg}
            alt={data.businessName}
            onError={(e) => handleImgFallback(e, data.media.fallbackImage)}
            className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* GOOGLE REVIEWS */}
      <section className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
              Real Reviews from Real Clients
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

          <div className="text-center">
            <a href={data.googleMapsUri} target="_blank" rel="noopener noreferrer">
              <Button
                variant="outline"
                className="rounded-xl px-6 h-11 text-sm font-semibold border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                See All Reviews on Google &rarr;
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary-deep text-white text-center px-4">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6">Inspired by Our Work?</h2>
          <p className="text-blue-100 text-lg mb-10">
            Let&apos;s make your {data.city} project our next success story.
          </p>
          <Link to="/contact">
            <Button
              size="lg"
              className="bg-white text-primary hover:bg-slate-50 rounded-xl text-lg h-14 px-10 font-bold"
            >
              Get Your Free Quote ⚡
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Gallery;
