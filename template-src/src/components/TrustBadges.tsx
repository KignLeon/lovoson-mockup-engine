const BASE = import.meta.env.BASE_URL;

const BADGES = [
  { file: "bbb.png", alt: "BBB Accredited Business, A+ Rating" },
  { file: "licensed-insured.png", alt: "Licensed and Insured" },
  { file: "locally-owned.png", alt: "Locally Owned and Operated" },
];

/** Hero trust row: three real badge images on a white plate so each one stays readable over photos. */
export function TrustBadgeRow({ className = "" }: { className?: string }) {
  return (
    <ul
      className={`inline-flex flex-wrap items-center gap-x-5 gap-y-2 bg-white rounded-[3px] border-l-4 border-primary shadow-lg px-4 py-2.5 ${className}`}
    >
      {BADGES.map((b) => (
        <li key={b.file} className="flex items-center">
          <img
            src={`${BASE}badges/${b.file}`}
            alt={b.alt}
            loading="lazy"
            decoding="async"
            className="h-[48px] sm:h-[56px] w-auto object-contain"
          />
        </li>
      ))}
    </ul>
  );
}
