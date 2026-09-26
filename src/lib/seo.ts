export const seo = (title: string, description: string, extra: { jsonLd?: object } = {}) => ({
  meta: [
    { title: `${title} | Streamspell` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | Streamspell` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Streamspell" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: `${title} | Streamspell` },
    { name: "twitter:description", content: description },
  ],
  scripts: extra.jsonLd ? [{ type: "application/ld+json", children: JSON.stringify(extra.jsonLd) }] : [],
});
