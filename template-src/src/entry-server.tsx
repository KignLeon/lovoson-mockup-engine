import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppRoutes } from "./App";

// Server-side render one route. Returns body HTML + the head data the page's <SEO/> declared.
export function render(url: string, basename: string, data: unknown) {
  const g = globalThis as any;
  g.window = { __MOCKUP_DATA__: data, location: { pathname: url, origin: "" } };
  g.__SEO_COLLECT__ = null;
  try {
    const html = renderToString(
      <StaticRouter location={url} basename={basename}>
        <AppRoutes />
      </StaticRouter>
    );
    return { html, seo: g.__SEO_COLLECT__ };
  } finally {
    delete g.window;
  }
}
