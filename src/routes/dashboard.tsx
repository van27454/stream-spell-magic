import { createFileRoute, Link } from "@tanstack/react-router";
import { BookmarkIcon, Heart, Crown, Library, Bell, Settings, Receipt } from "lucide-react";
import { SiteLayout, PageHero, Reveal } from "@/components/mystic/SiteLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ ...seo("My Sanctuary", "Your saved readings, favourite services, membership and ritual library."), meta: [...seo("My Sanctuary", "Your saved readings, favourite services, membership and ritual library.").meta, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

const PANELS = [
  { icon: BookmarkIcon, title: "Saved readings", empty: "Summaries from your sessions will be kept here.", cta: ["/book", "Book your first reading"] },
  { icon: Heart, title: "Favourite services", empty: "Save the paths that call to you.", cta: ["/services", "Browse services"] },
  { icon: Crown, title: "Membership status", empty: "You are a Seeker. Upgrade for weekly card pulls and the ritual library.", cta: ["/membership", "View membership"] },
  { icon: Library, title: "Digital ritual library", empty: "Unlocks with Initiate and Inner Circle membership.", cta: ["/inner-circle", "Learn more"] },
  { icon: Bell, title: "Notifications", empty: "Moon reminders and session updates will appear here.", cta: null },
  { icon: Receipt, title: "Payment history", empty: "No payments yet.", cta: null },
  { icon: Settings, title: "Account settings", empty: "Manage your email, reminders and privacy preferences.", cta: ["/contact", "Contact us"] },
] as const;

function Dashboard() {
  return (
    <SiteLayout>
      <PageHero eyebrow="My sanctuary" title="Welcome back, seeker">Everything from your practice, gathered in one quiet place.</PageHero>
      <div className="mx-auto grid max-w-6xl gap-5 px-5 sm:grid-cols-2 lg:grid-cols-3">
        {PANELS.map((p, i) => (
          <Reveal key={p.title} delay={(i % 3) * 80} className="glass glass-hover flex flex-col p-7">
            <p.icon className="h-6 w-6 text-gold" />
            <h2 className="mt-4 text-2xl">{p.title}</h2>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.empty}</p>
            {p.cta && <Link to={p.cta[0]} className="mt-5 text-sm text-gold-soft hover:underline">{p.cta[1]} →</Link>}
          </Reveal>
        ))}
      </div>
    </SiteLayout>
  );
}
