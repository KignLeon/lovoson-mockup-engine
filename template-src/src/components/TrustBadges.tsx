const BASE = import.meta.env.BASE_URL;

const BADGES = [
  { file: "bbb.png", alt: "BBB Accredited Business, A+ Rating" },
  { file: "licensed-insured.png", alt: "Licensed and Insured" },
  { file: "locally-owned.png", alt: "Locally Owned and Operated" },
];

/** Hero trust row: three real badge images directly over the hero photo. */
export function TrustBadgeRow({ className = "" }: { className?: string }) {
  return (
    <ul
      className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${className}`}
    >
      {BADGES.map((b) => (
        <li key={b.file} className="flex items-center">
          <img
            src={`${BASE}badges/${b.file}`}
            alt={b.alt}
            loading="lazy"
            decoding="async"
            className="h-[47px] sm:h-[54px] w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
          />
        </li>
      ))}
    </ul>
  );
}
