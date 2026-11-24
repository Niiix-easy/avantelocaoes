import { createFileRoute } from "@tanstack/react-router";
import { listSitemapSlugs } from "@/lib/public-data.functions";

const PAGES = ["/", "/catalogo", "/locacao", "/venda", "/categorias", "/como-funciona", "/sobre", "/parceiro", "/orcamento", "/contato", "/atendimento", "/faq", "/privacidade", "/termos", "/cookies"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const items = await listSitemapSlugs();
        const urls = [...PAGES.map((p) => `<url><loc>${origin}${p}</loc></url>`),
          ...items.map((i) => `<url><loc>${origin}/produto/${encodeURIComponent(i.slug)}</loc><lastmod>${i.updated_at.slice(0, 10)}</lastmod></url>`)];
        return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`, { headers: { "Content-Type": "application/xml" } });
      },
    },
  },
});
