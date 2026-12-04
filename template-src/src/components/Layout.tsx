import { Outlet, Link, useLocation } from "react-router-dom";
import { MapPin, Clock, Phone, Mail, Menu, X, MessageSquare, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { ReviewGateModal } from "./ReviewGateModal";
import { DemoChatWidget } from "./DemoChatWidget";
import { getSiteData } from "@/lib/siteData";

export function Layout() {
  const data = getSiteData();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" },
    { to: "/services", label: "Services" },
    { to: "/gallery", label: "Gallery" },
    { to: "/contact", label: "Contact" },
  ];

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      {/* HEADER / NAVBAR */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/85 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4">
          {/* Left: Logo */}
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-extrabold text-base tracking-tight shadow-lg shadow-primary/20 shrink-0">
              {data.initials}
            </div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 truncate max-w-[200px] sm:max-w-[260px]">
              {data.businessName}
            </span>
          </Link>

          {/* Center: Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-7 font-medium text-slate-600">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`transition-colors ${
                  isActive(item.to)
                    ? "text-primary font-semibold"
                    : "hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Info & CTA */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            <div className="flex flex-col text-xs text-slate-500 gap-1">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <MapPin size={12} className="text-primary shrink-0" /> {data.location}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} className="text-primary shrink-0" /> Free Estimates
                </span>
              </div>
              <div className="flex items-center gap-3 font-medium text-slate-700">
                <a
                  href={`tel:${data.phoneRaw}`}
                  className="flex items-center gap-1 hover:text-primary transition-colors"
                >
                  <Phone size={12} className="text-primary shrink-0" /> {data.phone}
                </a>
                <a
                  href={`mailto:${data.email}`}
                  className="flex items-center gap-1 hover:text-primary transition-colors max-w-[190px] truncate"
                >
                  <Mail size={12} className="text-primary shrink-0" /> {data.email}
                </a>
              </div>
            </div>
            <Link to="/contact">
              <Button className="btn-gradient rounded-xl font-semibold px-6">
                Get Free Quote ⚡
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="lg:hidden text-slate-900 p-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-20 left-0 w-full bg-white border-b shadow-lg py-4 px-4 flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`text-lg font-medium p-2.5 rounded-lg ${
                  isActive(item.to)
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-slate-800 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="h-px bg-slate-100 my-2" />
            <a
              href={`tel:${data.phoneRaw}`}
              className="flex items-center gap-2 text-sm font-semibold text-slate-700 px-2.5 py-1.5"
            >
              <Phone size={16} className="text-primary" /> {data.phone}
            </a>
            <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)}>
              <Button className="btn-gradient w-full rounded-xl font-semibold mt-1">
                Get Free Quote ⚡
              </Button>
            </Link>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="bg-[#0f172a] text-slate-300 pt-16 pb-40 lg:pb-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Col 1 */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 text-white mb-2">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center font-extrabold text-base shrink-0">
                  {data.initials}
                </div>
                <span className="font-extrabold text-xl tracking-tight">
                  {data.businessName}
                </span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                Premium {data.tradeLower} services for {data.location} homes and businesses. Quality workmanship, honest pricing, and results you can trust.
              </p>
              <div className="flex flex-wrap gap-3 mt-2">
                <a
                  href={data.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 hover:bg-primary transition-colors text-white text-xs font-semibold"
                >
                  Google Profile <ExternalLink size={13} />
                </a>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-review-modal"))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-primary transition-colors text-white text-xs font-semibold"
                >
                  ⭐ Leave a Review
                </button>
              </div>
            </div>

            {/* Col 2 */}
            <div>
              <h4 className="text-white font-bold mb-6 tracking-wide">COMPANY</h4>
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
              <h4 className="text-white font-bold mb-6 tracking-wide">SERVICES</h4>
              <ul className="flex flex-col gap-3 text-sm">
                {data.services.slice(0, 5).map((service, i) => (
                  <li key={i}>
                    <Link to="/services" className="hover:text-primary transition-colors">
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4 */}
            <div>
              <h4 className="text-white font-bold mb-6 tracking-wide">CONTACT</h4>
              <ul className="flex flex-col gap-4 text-sm">
                <li className="flex items-start gap-3">
                  <Phone size={18} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <a
                      href={`tel:${data.phoneRaw}`}
                      className="hover:text-primary transition-colors block text-white font-medium"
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

          <div className="w-full h-[260px] bg-slate-800 rounded-2xl overflow-hidden mb-8">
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
                Designed by <span className="text-primary-light font-medium">Lovoson Media</span>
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
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-50 flex items-center justify-between px-2 py-2 pb-safe">
        <a
          href={`tel:${data.phoneRaw}`}
          className="flex flex-col items-center justify-center flex-1 py-1.5 text-slate-600 hover:text-primary"
        >
          <Phone size={20} className="mb-1" />
          <span className="text-[10px] font-semibold uppercase tracking-wide">Call</span>
        </a>
        <Link
          to="/contact"
          className="flex flex-col items-center justify-center flex-1 py-1.5 text-slate-600 hover:text-primary"
        >
          <Mail size={20} className="mb-1" />
          <span className="text-[10px] font-semibold uppercase tracking-wide">Quote</span>
        </Link>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("open-review-modal"))}
          className="flex flex-col items-center justify-center flex-1 py-1.5 text-slate-600 hover:text-primary"
        >
          <span className="text-lg leading-none mb-1">⭐</span>
          <span className="text-[10px] font-semibold uppercase tracking-wide">Review</span>
        </button>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("open-demo-chat"))}
          className="flex flex-col items-center justify-center flex-1 py-1.5 text-primary"
        >
          <MessageSquare size={20} className="mb-1" />
          <span className="text-[10px] font-semibold uppercase tracking-wide">Chat</span>
        </button>
      </div>

      <ReviewGateModal />
      <DemoChatWidget />
    </div>
  );
}
