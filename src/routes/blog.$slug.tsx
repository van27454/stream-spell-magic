import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout, PageHero, Reveal } from "@/components/mystic/SiteLayout";
import { POSTS } from "@/lib/mystic-content";
import { POST_BODIES } from "@/lib/journal-bodies";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = POSTS.find((p) => p.slug === params.slug);
    if (!post) throw notFound();
    return { post, body: POST_BODIES[post.slug] ?? [] };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Article not found — Streamspell" }, { name: "robots", content: "noindex" }] };
    const t = `${loaderData.post.title} — Streamspell Journal`;
    return { meta: [
      { title: t }, { name: "description", content: loaderData.post.excerpt },
      { property: "og:title", content: t }, { property: "og:description", content: loaderData.post.excerpt },
      { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  notFoundComponent: ArticleNotFound,
  component: Article,
});

function ArticleNotFound() {
  return <SiteLayout><PageHero eyebrow="Journal" title="Article not found">This entry doesn't exist. <Link to="/blog" className="text-gold underline">Back to the journal</Link></PageHero></SiteLayout>;
}

function Article() {
  const { post, body } = Route.useLoaderData();
  return (
    <SiteLayout>
      <PageHero eyebrow={`${post.tag} · ${post.read}`} title={post.title}>{post.excerpt}</PageHero>
      <article className="mx-auto max-w-2xl space-y-6 px-5 pb-16 text-lg leading-relaxed text-muted-foreground">
        {body.map((para, i) => <Reveal key={i} delay={i * 60}><p>{para}</p></Reveal>)}
        <p className="pt-6 text-sm">Shared for reflection only — not a substitute for professional advice.</p>
        <Link to="/blog" className="inline-block text-gold underline">← Back to the journal</Link>
      </article>
    </SiteLayout>
  );
}
