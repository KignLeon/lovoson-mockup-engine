import { Outlet, Link, useLocation } from "react-router-dom";
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  Menu,
  X,
  MessageSquare,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Star,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { ReviewGateModal } from "./ReviewGateModal";
import { DemoChatWidget } from "./DemoChatWidget";
import { TradeMark } from "./TradeMark";
import { getSiteData, slugifyService } from "@/lib/siteData";

function Breadcrumbs({ pathname }: { pathname: string }) {
  const data = getSiteData();
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return null;
  if (parts[0] === "services" && parts[1]) return null; // service pages render their own hero breadcrumb
  const labels: Record<string, string> = {
    about: "About",
    services: "Services",
    gallery: "Gallery",
    contact: "Contact",
  };
  const crumbs: { label: string; to: string }[] = [{ label: "Home", to: "/" }];
  if (labels[parts[0]]) crumbs.push({ label: labels[parts[0]], to: `/${parts[0]}` });
  if (parts[0] === "services" && parts[1]) {
    const svc = data.services.find((x) => x.slug === parts[1]);
    if (svc) crumbs.push({ label: svc.title, to: pathname });
  }
  if (crumbs.length < 2) return null;
  return (
    <nav aria-label="Breadcrumb" className="bg-slate-100 border-b border-slate-200">
      <ol className="container mx-auto px-4 py-2.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600">
        {crumbs.map((c, i) => (
          <li key={c.to} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={12} aria-hidden="true" className="text-slate-400" />}
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className="text-slate-900">{c.label}</span>
            ) : (
              <Link to={c.to} className="hover:text-primary hover:underline">{c.label}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Layout() {
  const data = getSiteData();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isMobileServicesOpen, setIsMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" },
    { to: "/services", label: "Services", hasDropdown: true },
    { to: "/gallery", label: "Gallery" },
    { to: "/contact", label: "Contact" },
  ];

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const serviceHref = (service: { slug?: string; title: string }) =>
    `/services/${service.slug || slugifyService(service.title)}`;

  useEffect(() => {
    setIsServicesOpen(false);
    setIsMobileMenuOpen(false);
    setIsMobileServicesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsServicesOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsServicesOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsServicesOpen(true);
  };

  const handleMouseLeave = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setIsServicesOpen(false);
    }, 150);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      {/* TOP UTILITY BAR (Desktop) */}
      <div className="hidden lg:block bg-primary text-primary-foreground text-[13px] font-semibold">
        <div className="container mx-auto px-4 h-10 flex items-center justify-between gap-6">
          <div className="flex items-center gap-5 min-w-0">
            <a
              href={`tel:${data.phoneRaw}`}
              className="flex items-center gap-1.5 font-bold hover:underline transition-colors shrink-0"
            >
              <Phone size={13} className="shrink-0" />
              {data.phone}
            </a>
            <span className="opacity-50" aria-hidden="true">|</span>
            <a
              href={`mailto:${data.email}`}
              className="flex items-center gap-1.5 hover:underline transition-colors truncate"
            >
              <Mail size={13} className="shrink-0" />
              <span className="truncate">{data.email}</span>
            </a>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="shrink-0" />
              {data.location}
            </span>
            <span className="opacity-50" aria-hidden="true">|</span>
            <span className="flex items-center gap-1.5">
              <Clock size={13} className="shrink-0" />
              {data.hours || "Free Estimates"}
            </span>
          </div>
        </div>
      </div>

      {/* MAIN STICKY NAVBAR */}
      <header className="sticky top-0 z-50 w-full bg-white border-b-2 border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4">
          {/* Left: Logo */}
          <Link to="/" className="flex items-center gap-3 min-w-0 shrink group">
            <TradeMark
              tradeKey={data.tradeKey}
              tradeDisplay={data.tradeDisplay}
              initials={data.initials}
              size="md"
              className="group-hover:scale-[1.03] transition-transform"
            />
            <span className="font-display font-extrabold uppercase tracking-[0.015em] leading-[1.02] text-[17px] sm:text-[19px] lg:text-[21px] text-slate-900 max-w-[260px] sm:max-w-[340px] lg:max-w-[380px]">
              {data.businessName}
            </span>
          </Link>

          {/* Center: Desktop Nav */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7 font-display">
            {navLinks.map((item) => {
              if (item.hasDropdown) {
                return (
                  <div
                    key={item.to}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    onFocus={handleMouseEnter}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        setIsServicesOpen(false);
                      }
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setIsServicesOpen((prev) => !prev)}
                      aria-expanded={isServicesOpen}
                      aria-haspopup="menu"
                      className={`inline-flex items-center gap-1 text-[15px] font-bold uppercase tracking-[0.06em] py-2 transition-colors border-b-2 ${
                        isActive(item.to) || isServicesOpen
                          ? "text-primary border-primary"
                          : "text-slate-800 border-transparent hover:text-primary"
                      }`}
                    >
                      {item.label}
                      <ChevronDown
                        size={15}
                        strokeWidth={2.8}
                        className={`transition-transform duration-150 ${
                          isServicesOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isServicesOpen && (
                      <div className="absolute top-full left-0 pt-2.5 z-50">
                        <div
                          role="menu"
                          className="rounded-[3px] border border-slate-200 border-t-[3px] border-t-primary shadow-[0_14px_34px_rgba(15,23,42,0.14)] min-w-[290px] max-w-[350px] py-0 overflow-hidden bg-[#fffdf9]"
                        >
                          <Link
                            to="/services"
                            role="menuitem"
                            onClick={() => setIsServicesOpen(false)}
                            className="flex items-center justify-between px-5 py-3.5 text-[14px] font-display font-extrabold uppercase tracking-[0.07em] text-slate-900 border-b border-slate-200 hover:bg-slate-50 transition-colors"
                          >
                            <span>ALL SERVICES</span>
                            <ChevronRight size={16} strokeWidth={2.8} className="text-primary shrink-0" />
                          </Link>
                          <div className="max-h-[65vh] overflow-y-auto divide-y divide-slate-100">
                            {data.services.map((service, idx) => {
                              const href = serviceHref(service);
                              const activeSvc = location.pathname === href;
                              return (
                                <Link
                                  key={service.slug || `${service.title}-${idx}`}
                                  to={href}
                                  role="menuitem"
                                  onClick={() => setIsServicesOpen(false)}
                                  className={`block px-5 py-3 text-[13.5px] font-heading font-bold uppercase tracking-[0.04em] leading-snug transition-colors border-l-[3px] ${
                                    activeSvc
                                      ? "bg-slate-100 text-primary border-l-primary"
                                      : "text-slate-700 border-l-transparent hover:text-primary hover:bg-slate-50 hover:border-l-primary"
                                  }`}
                                >
                                  {service.title}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-[15px] font-bold uppercase tracking-[0.06em] py-2 transition-colors border-b-2 ${
                    isActive(item.to)
                      ? "text-primary border-primary"
                      : "text-slate-800 border-transparent hover:text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Desktop CTA */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            <a href={`tel:${data.phoneRaw}`} className="flex items-center gap-2.5 group">
              <Phone size={26} strokeWidth={2.4} className="text-primary" />
              <span className="flex flex-col leading-none">
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 mb-1">Free Estimates</span>
                <span className="font-display font-extrabold text-[26px] text-slate-900 group-hover:text-primary transition-colors">{data.phone}</span>
              </span>
            </a>
            <Link to="/contact">
              <Button className="bg-primary text-primary-foreground hover:bg-primary-deep rounded-[3px] font-display font-extrabold uppercase tracking-[0.06em] text-[15px] px-6 h-11 shadow-sm inline-flex items-center gap-2 transition-colors">
                Get Free Quote
                <ArrowRight size={16} strokeWidth={2.8} />
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="lg:hidden text-slate-900 p-2 rounded-[4px] border border-slate-200 hover:bg-slate-50 shrink-0"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-20 left-0 w-full bg-white border-b-2 border-slate-200 shadow-xl py-4 px-4 flex flex-col gap-1 max-h-[calc(100vh-5rem)] overflow-y-auto">
            {navLinks.map((item) => {
              if (item.hasDropdown) {
                return (
                  <div key={item.to} className="border-b border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsMobileServicesOpen((prev) => !prev)}
                      aria-expanded={isMobileServicesOpen}
                      className={`w-full flex items-center justify-between font-display text-[15px] font-bold uppercase tracking-[0.05em] p-3 rounded-[4px] ${
                        isActive(item.to)
                          ? "bg-primary/10 text-slate-900 border-l-4 border-primary"
                          : "text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={18}
                        className={`transition-transform duration-150 ${
                          isMobileServicesOpen ? "rotate-180 text-primary" : "text-slate-500"
                        }`}
                      />
                    </button>
                    {isMobileServicesOpen && (
                      <div className="pl-3 pb-2 flex flex-col border-l-2 border-slate-200 ml-3 mt-1 mb-1">
                        <Link
                          to="/services"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center justify-between px-3 py-2 text-[12.5px] font-display font-extrabold uppercase tracking-[0.05em] text-slate-900 hover:text-primary border-b border-slate-100"
                        >
                          <span>All Services</span>
                          <ChevronRight size={14} className="text-primary" />
                        </Link>
                        {data.services.map((service, idx) => (
                          <Link
                            key={service.slug || `${service.title}-${idx}`}
                            to={serviceHref(service)}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="px-3 py-2 text-[12.5px] font-semibold uppercase tracking-[0.04em] text-slate-700 hover:text-primary border-b border-slate-50 last:border-b-0 leading-snug"
                          >
                            {service.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`font-display text-[15px] font-bold uppercase tracking-[0.05em] p-3 rounded-[4px] border-b border-slate-100 ${
                    isActive(item.to)
                      ? "bg-primary/10 text-slate-900 border-l-4 border-primary"
                      : "text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-3 flex flex-col gap-2">
              <a
                href={`tel:${data.phoneRaw}`}
                className="flex items-center gap-2 text-sm font-bold text-slate-800 px-3 py-2 border border-slate-200 rounded-[4px] bg-slate-50"
              >
                <Phone size={16} className="text-primary" /> {data.phone}
              </a>
              <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="bg-primary text-primary-foreground hover:bg-primary-deep w-full rounded-[4px] font-display font-bold uppercase tracking-[0.05em] h-11 inline-flex items-center justify-center gap-2">
                  Get Free Quote
                  <ArrowRight size={15} strokeWidth={2.5} />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* VISIBLE BREADCRUMBS (inner pages) */}
      <Breadcrumbs pathname={location.pathname} />

      {/* MAIN CONTENT */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="bg-[#0f172a] text-slate-300 pt-16 pb-40 lg:pb-24 border-t-4 border-primary">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Col 1 */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 text-white mb-1">
                <TradeMark
                  tradeKey={data.tradeKey}
                  tradeDisplay={data.tradeDisplay}
                  initials={data.initials}
                  size="md"
                />
                <span className="font-display font-extrabold text-xl leading-[1.1] tracking-tight">
                  {data.businessName}
                </span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                Reliable {data.tradeLower} services for {data.location} homes and businesses. Quality workmanship, honest pricing, and results you can trust.
              </p>
              <div className="flex flex-wrap gap-2.5 mt-2">
                <a
                  href={data.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] bg-white/10 hover:bg-primary hover:text-primary-foreground transition-colors text-white text-xs font-bold uppercase tracking-wide border border-white/10"
                >
                  Google Profile <ExternalLink size={13} />
                </a>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-review-modal"))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-white/10 hover:bg-primary hover:text-primary-foreground transition-colors text-white text-xs font-bold uppercase tracking-wide border border-white/10"
                >
                  <Star size={13} className="fill-[#f59e0b] text-[#f59e0b]" />
                  Leave a Review
                </button>
              </div>
            </div>

            {/* Col 2 */}
            <div>
              <h4 className="font-display text-white font-bold mb-6 uppercase tracking-[0.08em] text-sm">
                Company
              </h4>
              <ul className="flex flex-col gap-3 text-sm">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
                <li><Link to="/services" className="hover:text-primary transition-colors">Our Services</Link></li>
                <li><Link to="/gallery" className="hover:text-primary transition-colors">Project Gallery</Link></li>
                <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
              </ul>
            </div>

            {/* Col 3 */}
            <div>
              <h4 className="font-display text-white font-bold mb-6 uppercase tracking-[0.08em] text-sm">
                Services
              </h4>
              <ul className="flex flex-col gap-3 text-sm">
                {data.services.slice(0, 6).map((service, i) => (
                  <li key={service.slug || i}>
                    <Link to={serviceHref(service)} className="hover:text-primary transition-colors">
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4 */}
            <div>
              <h4 className="font-display text-white font-bold mb-6 uppercase tracking-[0.08em] text-sm">
                Contact
              </h4>
              <ul className="flex flex-col gap-4 text-sm">
                <li className="flex items-start gap-3">
                  <Phone size={18} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <a
                      href={`tel:${data.phoneRaw}`}
                      className="hover:text-primary transition-colors block text-white font-semibold"
                    >
                      {data.phone}
                    </a>
                    <span className="text-slate-400 text-xs">{data.hours}</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail size={18} className="text-primary shrink-0 mt-0.5" />
                  <a
                    href={`mailto:${data.email}`}
                    className="hover:text-primary transition-colors break-all"
                  >
                    {data.email}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="text-primary shrink-0 mt-0.5" />
                  <span>{data.address || data.location}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="w-full h-[260px] bg-slate-800 rounded-[4px] border border-white/10 overflow-hidden mb-8">
            <iframe
              src={`https://maps.google.com/maps?q=${data.mapQueryEncoded}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`${data.businessName} Service Area Map`}
            />
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-400">
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-center md:text-left">
              <p>&copy; {data.year} {data.businessName}. All rights reserved.</p>
              <span className="hidden md:inline text-slate-700">|</span>
              <a
                href="https://www.lovoson.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Designed by <span className="text-primary-light font-semibold">Lovoson Media</span>
              </a>
            </div>
            {data.photoAttribution && (
              <p className="text-xs text-slate-500 text-center md:text-right">
                {data.photoAttribution}
              </p>
            )}
          </div>
        </div>
      </footer>

      {/* MOBILE STICKY BOTTOM BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t-2 border-slate-200 shadow-lg z-50 flex items-center justify-between px-2 py-2 pb-safe">
        <a
          href={`tel:${data.phoneRaw}`}
          className="flex flex-col items-center justify-center flex-1 py-1.5 text-slate-700 hover:text-primary"
        >
          <Phone size={19} className="mb-1" />
          <span className="font-display text-[10px] font-bold uppercase tracking-wider">Call</span>
        </a>
        <Link
          to="/contact"
          className="flex flex-col items-center justify-center flex-1 py-1.5 text-slate-700 hover:text-primary"
        >
          <Mail size={19} className="mb-1" />
          <span className="font-display text-[10px] font-bold uppercase tracking-wider">Quote</span>
        </Link>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("open-review-modal"))}
          className="flex flex-col items-center justify-center flex-1 py-1.5 text-slate-700 hover:text-primary"
        >
          <Star size={19} className="mb-1" />
          <span className="font-display text-[10px] font-bold uppercase tracking-wider">Review</span>
        </button>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("open-demo-chat"))}
          className="flex flex-col items-center justify-center flex-1 py-1.5 bg-primary text-primary-foreground rounded-[4px] mx-1"
        >
          <MessageSquare size={19} className="mb-1" />
          <span className="font-display text-[10px] font-bold uppercase tracking-wider">Chat</span>
        </button>
      </div>

      <ReviewGateModal />
      <DemoChatWidget />
    </div>
  );
}
