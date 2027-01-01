import { ShieldCheck, BadgeDollarSign, Star, Home, ThumbsUp } from "lucide-react";
import { getSiteData } from "@/lib/siteData";

function useBadges() {
  const data = getSiteData();
  return [
    { icon: ShieldCheck, top: "Licensed", bottom: "& Insured" },
    { icon: BadgeDollarSign, top: "Free", bottom: "Estimates" },
    { icon: Star, top: `${data.rating} Star`, bottom: "Google Rated" },
    { icon: Home, top: "Locally", bottom: `Owned in ${data.city}` },
    { icon: ThumbsUp, top: "Satisfaction", bottom: "Focused" },
  ];
}

/** Solid white plates that stay readable over hero photos. */
export function TrustBadgeRow({ className = "" }: { className?: string }) {
  const badges = useBadges();
  return (
    <ul className={`flex flex-wrap gap-2.5 ${className}`}>
      {badges.slice(0, 4).map((b) => (
        <li
          key={b.top}
          className="flex items-center gap-2.5 bg-white rounded-[3px] border-l-4 border-primary pl-2.5 pr-4 py-2 shadow-md"
        >
          <b.icon size={22} strokeWidth={2.3} className="text-primary shrink-0" />
          <span className="flex flex-col leading-none">
            <span className="font-display font-extrabold uppercase text-[15px] text-slate-900">{b.top}</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 mt-0.5">{b.bottom}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Hex-nut seals matching the logo, for the trust band. */
export function TrustSeals() {
  const badges = useBadges();
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
      {badges.map((b) => (
        <div key={b.top} className="flex flex-col items-center text-center">
          <div className="relative w-[84px] h-[84px]">
            <svg viewBox="0 0 64 64" width="84" height="84" aria-hidden="true" className="drop-shadow-md">
              <polygon points="32,2.5 58,17.2 58,46.8 32,61.5 6,46.8 6,17.2" fill="hsl(var(--primary))" stroke="hsl(var(--primary-deep))" strokeWidth="2.5" strokeLinejoin="round" />
              <polygon points="32,8 53,20 53,44 32,56 11,44 11,20" fill="none" stroke="hsl(var(--primary-foreground) / 0.35)" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-primary-foreground">
              <b.icon size={30} strokeWidth={2.4} />
            </div>
          </div>
          <div className="mt-3 font-display font-extrabold uppercase text-lg text-slate-900 leading-tight">{b.top}</div>
          <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">{b.bottom}</div>
        </div>
      ))}
    </div>
  );
}
