interface TradeMarkProps {
  tradeKey?: string;
  tradeDisplay?: string;
  initials: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_PX: Record<NonNullable<TradeMarkProps["size"]>, number> = {
  sm: 36,
  md: 46,
  lg: 54,
};

type TradeEmblemKind =
  | "electric"
  | "roofing"
  | "plumbing"
  | "hvac"
  | "painting"
  | "landscaping"
  | "masonry"
  | "carpentry"
  | "auto"
  | "wash"
  | "solar"
  | "security"
  | "truck"
  | "general";

function resolveEmblemKind(token: string): TradeEmblemKind {
  if (/(solar|photovoltaic|energy)/.test(token)) return "solar";
  if (/(electric|wiring|breaker|lighting|panel)/.test(token)) return "electric";
  if (/(roof|siding|gutter|shingle)/.test(token)) return "roofing";
  if (/(hvac|heat|cool|air\s*cond|furnace|duct|\bac\b)/.test(token)) return "hvac";
  if (/(paint|coat|drywall|stucco)/.test(token)) return "painting";
  if (/(tree|landscap|lawn|yard|irrigat|arbor|garden)/.test(token)) return "landscaping";
  if (/(auto|car|detail|mechanic|towing|garage\s*door)/.test(token)) return "auto";
  if (/(concrete|floor|mason|tile|pave|brick|epox|stone|asphalt)/.test(token)) return "masonry";
  if (/(pressure|power\s*wash|soft\s*wash|pool|water|window|clean)/.test(token)) return "wash";
  if (/(fenc|pest|security|lock|termite|gate)/.test(token)) return "security";
  if (/(junk|mov|haul|demo|excavat|truck|dumpster)/.test(token)) return "truck";
  if (/(carpent|remodel|construct|build|deck|cabinet|kitchen|bath|framing|general\s*contract)/.test(token)) return "carpentry";
  if (/(plumb|drain|pipe|sewer|faucet|handyman|repair|maintenance)/.test(token)) return "plumbing";
  return "general";
}

function TradeEmblemSvg({ kind }: { kind: TradeEmblemKind }) {
  switch (kind) {
    case "electric":
      // Bold high-voltage bolt with crisp notch
      return (
        <path
          d="M35.5 13L18 35h11.5L27 51l19-24H34.5l1-14z"
          fill="currentColor"
        />
      );
    case "roofing":
      // Sharp pitched gable roof with ridge beam and chimney
      return (
        <path
          d="M12.5 32.5L32 14.5l7.5 6.9V17h5.5v9.5l6.5 6H46V48H18V32.5h-5.5zm14 15.5V37.5h11V48h-11zm0-17h11v-2.5L32 23.2l-5.5 5.3V31z"
          fill="currentColor"
        />
      );
    case "hvac":
      // Balanced 3-blade industrial turbine fan
      return (
        <path
          d="M32 15a5.2 5.2 0 0 1 5.2 5.2c0 3.2-1.8 6.4-4 8.6 3.7-.7 7.6.9 9.2 4.3 1.7 3.6-.3 7.6-3.9 8.7-2.8.9-6.2-.5-8.4-3.3.6 3.7-.9 7.6-4.3 9.2-3.6 1.7-7.6-.3-8.7-3.9-.9-2.8.5-6.2 3.3-8.4-3.7.6-7.6-.9-9.2-4.3-1.7-3.6.3-7.6 3.9-8.7 2.8-.9 6.2.5 8.4 3.3-.6-3.7.9-7.6 4.3-9.2.9-.3 1.9-.5 4.2-.5zm0 13.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"
          fill="currentColor"
        />
      );
    case "painting":
      // Heavy-duty paint roller with angled bracket and grip
      return (
        <path
          d="M15 17h27v11H15V17zm27 4h5v9.5L33.5 35v4.5h3.5V50H27V39.5h3.5V32l11.5-3.8V21z"
          fill="currentColor"
        />
      );
    case "landscaping":
      // Layered evergreen silhouette + sturdy trunk
      return (
        <path
          d="M32 13L18.5 31h7.5L17 43h12.5v7h5v-7H47l-9-12h7.5L32 13z"
          fill="currentColor"
        />
      );
    case "masonry":
      // Staggered structural brickwork / block bond
      return (
        <path
          d="M13 18h17v10H13V18zm19 0h19v10H32V18zM13 30h11v10H13V30zm13 0h16v10H26V30zm18 0h7v10h-7V30zM13 42h17v8H13v-8zm19 0h19v8H32v-8z"
          fill="currentColor"
        />
      );
    case "carpentry":
      // Solid framing hammer head & tapered handle
      return (
        <path
          d="M16 19.5l14-4.5 16 4.5-2.5 6.5h-8v24h-8.5V26h-8l-3-6.5z"
          fill="currentColor"
        />
      );
    case "auto":
      // Bold geometric wrench + caliper wheel arc
      return (
        <path
          d="M32 14a18 18 0 1 0 18 18 18 18 0 0 0-18-18zm0 6a12 12 0 1 1-12 12 12 12 0 0 1 12-12zm-4 7v10l4 3 4-3V27h-8z"
          fill="currentColor"
        />
      );
    case "wash":
      // Pressure jet droplet with inner sheen
      return (
        <path
          d="M32 13.5S17 30 17 39a15 15 0 0 0 30 0c0-9-15-25.5-15-25.5zm-3.5 31.2c-4.2-1-6.5-4.3-6.5-8.2 0-.8.6-1.5 1.5-1.5s1.5.7 1.5 1.5c0 2.6 1.5 4.6 4.2 5.3.8.2 1.3 1 1.1 1.8-.2.8-1 1.3-1.8 1.1z"
          fill="currentColor"
        />
      );
    case "solar":
      // Tilted solar array panel with center crossbar
      return (
        <path
          d="M17 19h30l4 18H13l4-18zm5.5 4l-1.8 9h9.8v-9h-8zm11 0v9h9.8l-1.8-9h-8zM22 41h20v4H35v4h-6v-4h-7v-4z"
          fill="currentColor"
        />
      );
    case "security":
      // Heavy architectural shield with solid check notch
      return (
        <path
          d="M32 13L16 19.5v13.8c0 9.1 6.7 15.8 16 18.7 9.3-2.9 16-9.6 16-18.7V19.5L32 13zm-2.3 25.4l-7.2-7.2 2.9-2.9 4.3 4.3 9-9 2.9 2.9-11.9 11.9z"
          fill="currentColor"
        />
      );
    case "truck":
      // Heavy-duty flatbed hauler silhouette
      return (
        <path
          d="M12 22h24v16h2.5l5-9H48l4 9v6h-4a5 5 0 0 1-10 0H26a5 5 0 0 1-10 0h-4V22zm9 20a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm22 0a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"
          fill="currentColor"
        />
      );
    case "plumbing":
    case "general":
    default:
      // Classic Handyman X-inspired heavy mechanic's wrench
      return (
        <path
          d="M41.2 16.3a9 9 0 0 0-10.3 10.9L17.4 40.7a3.8 3.8 0 0 0 5.4 5.4l13.5-13.5a9 9 0 0 0 10.9-10.3l-4.9 4.9-5-5 4.9-4.9-.9-.9z"
          fill="currentColor"
        />
      );
  }
}

export function TradeMark({
  tradeKey,
  tradeDisplay,
  initials,
  size = "md",
  className = "",
}: TradeMarkProps) {
  const token = `${tradeKey || ""} ${tradeDisplay || ""}`.toLowerCase();
  const kind = resolveEmblemKind(token);
  const px = SIZE_PX[size];

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: px, height: px }}
      aria-label={`${tradeDisplay || initials} emblem`}
    >
      <svg
        viewBox="0 0 64 64"
        width={px}
        height={px}
        className="w-full h-full drop-shadow-[0_2px_3px_rgba(15,23,42,0.18)]"
        aria-hidden="true"
      >
        {/* Outer precision hex nut plate in brand primary */}
        <polygon
          points="32,2.5 58,17.2 58,46.8 32,61.5 6,46.8 6,17.2"
          fill="hsl(var(--primary))"
          stroke="hsl(var(--primary-deep))"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Recessed industrial inner bevel */}
        <polygon
          points="32,8 53,20 53,44 32,56 11,44 11,20"
          fill="none"
          stroke="hsl(var(--primary-foreground) / 0.28)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Bold geometric trade mark */}
        <g style={{ color: "hsl(var(--primary-foreground))" }}>
          <TradeEmblemSvg kind={kind} />
        </g>
      </svg>
    </span>
  );
}
