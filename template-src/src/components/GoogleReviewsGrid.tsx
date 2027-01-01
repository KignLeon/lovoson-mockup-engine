import { Star, BadgeCheck } from "lucide-react";
import { SiteReview } from "@/lib/siteData";

export function GoogleLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export function GoogleFiveStarBadge({ rating, reviewCount }: { rating: string; reviewCount: number }) {
  return (
    <div className="inline-flex items-center gap-3 bg-white border border-slate-200 rounded-[4px] px-5 py-3 shadow-sm">
      <GoogleLogo className="w-7 h-7 shrink-0" />
      <div className="text-left">
        <div className="flex items-center gap-1.5">
          <span className="font-display font-extrabold text-slate-900 text-lg leading-none">{rating}</span>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} size={15} className="fill-[#f59e0b] text-[#f59e0b]" />
            ))}
          </div>
        </div>
        <p className="text-xs font-semibold text-slate-600 mt-1">
          {reviewCount > 0 ? `${reviewCount}+ Verified Google Reviews` : "5-Star Rated on Google"}
        </p>
      </div>
    </div>
  );
}

function initialsOf(name: string) {
  const parts = String(name || "C").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function GoogleReviewsGrid({ reviews }: { reviews: SiteReview[] }) {
  const displayed = (reviews || []).slice(0, 6);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {displayed.map((review, i) => {
        const stars = Math.min(5, Math.max(1, Number(review.rating) || 5));
        return (
          <div
            key={`${review.author}-${i}`}
            className="bg-white rounded-[4px] border border-slate-200 p-6 shadow-sm hover:border-slate-300 transition-colors flex flex-col justify-between text-left"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[4px] bg-slate-100 border border-slate-200 text-slate-900 font-display font-extrabold text-sm flex items-center justify-center shrink-0">
                    {initialsOf(review.author)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-slate-900 text-base leading-tight truncate">
                      {review.author}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">{review.location}</div>
                  </div>
                </div>
                <GoogleLogo className="w-5 h-5 shrink-0 mt-0.5" />
              </div>

              <div className="flex items-center gap-0.5 mb-3">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={15}
                    className={
                      s <= stars
                        ? "fill-[#f59e0b] text-[#f59e0b]"
                        : "fill-slate-100 text-slate-200"
                    }
                  />
                ))}
              </div>

              <p className="text-slate-600 text-sm leading-relaxed">
                &ldquo;{review.text}&rdquo;
              </p>
            </div>

            {review.isGoogleReview && (
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <BadgeCheck size={14} className="text-primary shrink-0" />
                <span>Verified Google Review</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
