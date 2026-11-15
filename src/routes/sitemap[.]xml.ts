import { createFileRoute } from "@tanstack/react-router";

const PATHS = ["/", "/services", "/services/love", "/services/prosperity", "/services/luck", "/services/life-path", "/services/future", "/oracle", "/inner-circle", "/about", "/practitioners", "/book", "/membership", "/blog", "/blog/new-moon-intentions", "/blog/reading-the-wheel", "/blog/life-path-numbers", "/blog/candle-colours", "/contact", "/faq", "/safety", "/privacy", "/terms"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = new URL(request.url).origin;
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${PATHS.map((p) => `<url><loc>${origin}${p}</loc></url>`).join("")}</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml" } });
      },
    },
  },
});
