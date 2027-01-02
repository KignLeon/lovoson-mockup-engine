export interface SiteFaq {
  q: string;
  a: string;
}

export interface SiteService {
  slug?: string;
  title: string;
  desc: string;
  image: string;
  highlights?: string[];
  faqs?: SiteFaq[];
}

export interface SiteArea {
  name: string;
  slug: string;
}

export interface SiteReview {
  author: string;
  location: string;
  text: string;
  rating: number;
  isGoogleReview?: boolean;
}

export interface MockupSiteData {
  slug: string;
  businessName: string;
  initials: string;
  tradeKey?: string;
  tradeDisplay: string;
  tradeLower: string;
  brandColor?: string;
  brandHex?: string;
  canonicalUrl?: string;
  city: string;
  state: string;
  location: string;
  address: string;
  phone: string;
  phoneRaw: string;
  email: string;
  hours: string;
  weekdayHours: string[];
  rating: string;
  reviewCount: number;
  yearsExp: number;
  googleMapsUri: string;
  googleReviewUrl: string;
  mapQueryEncoded: string;
  year: string;
  photoAttribution: string;
  media: {
    heroImage: string;
    aboutImage: string;
    fallbackImage: string;
    serviceImages: string[];
    galleryImages: string[];
  };
  copy: {
    heroSubheadline: string;
    aboutParagraph1: string;
    aboutParagraph2: string;
    servicesIntro: string;
    ctaHeadline: string;
    ctaSubtext: string;
  };
  services: SiteService[];
  reviews: SiteReview[];
  areas: string[];
  serviceAreas: SiteArea[];
  faqs?: SiteFaq[];
  conversion: {
    vslUrl: string;
    enrollUrl: string;
    bookingUrl: string;
  };
}

declare global {
  interface Window {
    __MOCKUP_DATA__?: MockupSiteData;
  }
}

export function slugifyService(title: string): string {
  return String(title || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

const DEFAULT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=80";

const FALLBACK_DATA: MockupSiteData = {
  slug: "preview",
  businessName: "Local Pro Contractors",
  initials: "LP",
  tradeKey: "handyman",
  tradeDisplay: "Contracting",
  tradeLower: "contracting",
  city: "San Diego",
  state: "CA",
  location: "San Diego, CA",
  address: "San Diego, CA",
  phone: "(619) 555-0199",
  phoneRaw: "6195550199",
  email: "info@localprocontractors.com",
  hours: "Mon to Fri, 8:00 AM to 5:00 PM",
  weekdayHours: ["Mon - Fri: 8:00 AM - 5:00 PM", "Sat - Sun: By Appointment"],
  rating: "5.0",
  reviewCount: 48,
  yearsExp: 12,
  googleMapsUri: "https://www.google.com/maps",
  googleReviewUrl: "https://www.google.com/maps",
  mapQueryEncoded: "San%20Diego%2C%20CA",
  year: String(new Date().getFullYear()),
  photoAttribution: "",
  media: {
    heroImage: DEFAULT_FALLBACK_IMAGE,
    aboutImage: DEFAULT_FALLBACK_IMAGE,
    fallbackImage: DEFAULT_FALLBACK_IMAGE,
    serviceImages: [
      DEFAULT_FALLBACK_IMAGE,
      DEFAULT_FALLBACK_IMAGE,
      DEFAULT_FALLBACK_IMAGE,
      DEFAULT_FALLBACK_IMAGE,
      DEFAULT_FALLBACK_IMAGE,
      DEFAULT_FALLBACK_IMAGE,
    ],
    galleryImages: [
      DEFAULT_FALLBACK_IMAGE,
      DEFAULT_FALLBACK_IMAGE,
      DEFAULT_FALLBACK_IMAGE,
      DEFAULT_FALLBACK_IMAGE,
    ],
  },
  copy: {
    heroSubheadline:
      "Delivering reliable, top-rated local craftsmanship with transparent estimates and fast communication.",
    aboutParagraph1:
      "We built our reputation on honest pricing, responsive communication, and clean workmanship that lasts.",
    aboutParagraph2:
      "Whether it is a quick repair or a full project, our crew treats your home with respect from first call to final walkthrough.",
    servicesIntro:
      "Comprehensive local solutions tailored to your property with upfront pricing and dependable scheduling.",
    ctaHeadline: "Ready to Get Started? Get Your Free Quote Today.",
    ctaSubtext:
      "Contact our team today to schedule your free consultation and get a fast, transparent estimate.",
  },
  services: [
    {
      slug: "residential-service-and-repair",
      title: "Residential Service & Repair",
      desc: "Fast diagnostics and dependable repairs completed cleanly the first time.",
      image: DEFAULT_FALLBACK_IMAGE,
      highlights: [
        "Thorough troubleshooting and clear upfront estimates",
        "Clean, code-compliant workmanship on every visit",
        "Respectful crew that protects floors and leaves zero mess",
      ],
      faqs: [
        {
          q: "How quickly can you schedule a repair?",
          a: "We offer prompt local scheduling and prioritize urgent safety or service disruptions.",
        },
        {
          q: "Do you provide written pricing before starting work?",
          a: "Yes. You receive a clear, itemized estimate before any work begins.",
        },
      ],
    },
    {
      slug: "full-installations-and-upgrades",
      title: "Full Installations & Upgrades",
      desc: "Quality materials and experienced installation built for long-term performance.",
      image: DEFAULT_FALLBACK_IMAGE,
      highlights: [
        "Durable contractor-grade materials matched to your property",
        "Licensed, insured installation completed on schedule",
        "Full testing and walkthrough before final sign-off",
      ],
      faqs: [
        {
          q: "Do you handle permits and inspections when required?",
          a: "Yes. We manage necessary permits and ensure every installation meets local code requirements.",
        },
        {
          q: "Can you upgrade older systems without major disruption?",
          a: "We plan each job carefully to keep disruption low and finish on an agreed timeline.",
        },
      ],
    },
    {
      slug: "inspections-and-preventative-care",
      title: "Inspections & Preventative Care",
      desc: "Catch small issues early with thorough inspections and honest recommendations.",
      image: DEFAULT_FALLBACK_IMAGE,
      highlights: [
        "Comprehensive safety and performance checks",
        "Straightforward reports with zero pushy upsells",
        "Preventative maintenance that avoids costly emergencies",
      ],
      faqs: [
        {
          q: "How often should I schedule a preventative inspection?",
          a: "For most homes and businesses, an annual checkup helps catch wear before it becomes an expensive repair.",
        },
        {
          q: "What is included in your inspection?",
          a: "We inspect key components for wear, code issues, and safety risks, then walk you through our findings.",
        },
      ],
    },
  ],
  reviews: [
    {
      author: "Michael R.",
      location: "Google Review",
      text: "Showed up on time, explained the whole scope clearly, and left everything spotless. Easily the best local crew we have hired.",
      rating: 5,
      isGoogleReview: true,
    },
  ],
  areas: ["San Diego", "La Mesa", "El Cajon", "Chula Vista"],
  serviceAreas: [
    { name: "San Diego", slug: "san-diego" },
    { name: "La Mesa", slug: "la-mesa" },
    { name: "El Cajon", slug: "el-cajon" },
    { name: "Chula Vista", slug: "chula-vista" },
  ],
  faqs: [
    {
      q: "Are your estimates really free?",
      a: "Yes. Call or submit a request online for a straightforward, no-obligation quote.",
    },
    {
      q: "Do you serve both residential and commercial properties?",
      a: "Yes. Our experienced team handles projects for homeowners, property managers, and local businesses.",
    },
  ],
  conversion: {
    vslUrl: "https://www.lovoson.com/about/",
    enrollUrl: "https://buy.stripe.com/14AaEXgkN8VJ31ggeaeQM0x",
    bookingUrl: "https://api.leadconnectorhq.com/widget/booking/Px6mbV1JQxmcE1WApcLM",
  },
};

export function getSiteData(): MockupSiteData {
  if (typeof window !== "undefined" && window.__MOCKUP_DATA__) {
    return window.__MOCKUP_DATA__;
  }
  return FALLBACK_DATA;
}

export function handleImgFallback(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallbackUrl: string
) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === "1") return;
  img.dataset.fallbackApplied = "1";
  img.src = fallbackUrl || DEFAULT_FALLBACK_IMAGE;
}
