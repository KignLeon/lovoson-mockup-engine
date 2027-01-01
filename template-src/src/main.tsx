import { createRoot } from "react-dom/client";
import App, { getBasename } from "./App.tsx";
import { getSiteData } from "@/lib/siteData";
import "./index.css";

const data = getSiteData();
const basename = getBasename(window.location.pathname, data.slug);

// Old shared links used hash routes (#/about). Move them to real URLs.
const legacy = window.location.hash.match(/^#\/(.+)$/);
if (legacy) {
  window.history.replaceState(null, "", `${basename}/${legacy[1]}`);
}

createRoot(document.getElementById("root")!).render(<App basename={basename} />);
