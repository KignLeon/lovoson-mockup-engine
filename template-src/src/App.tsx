import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Projects from "./pages/Projects";
import ServiceAreas from "./pages/ServiceAreas";
import ServiceAreaDetail from "./pages/ServiceAreaDetail";
import Contact from "./pages/Contact";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const targetId = hash.replace("#", "");
      const timer = window.setTimeout(() => {
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

export const AppRoutes = () => (
  <>
    <ScrollToTop />
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Index />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:slug" element={<ServiceDetail />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/gallery" element={<Navigate to="/projects" replace />} />
        <Route path="/service-areas" element={<ServiceAreas />} />
        <Route path="/service-areas/:slug" element={<ServiceAreaDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Index />} />
      </Route>
    </Routes>
  </>
);

export function getBasename(pathname: string, slug: string): string {
  const prefix = `/m/${slug}`;
  return pathname === prefix || pathname.startsWith(`${prefix}/`) ? prefix : "";
}

const App = ({ basename }: { basename: string }) => (
  <BrowserRouter basename={basename}>
    <AppRoutes />
  </BrowserRouter>
);

export default App;
