import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { SiteLayout, PageHero } from "@/components/mystic/SiteLayout";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in | Streamspell" }, { name: "robots", content: "noindex" }, { name: "description", content: "Sign in to Streamspell." }, { property: "og:title", content: "Sign in | Streamspell" }, { property: "og:description", content: "Sign in to Streamspell." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Auth,
});

function Auth() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const go = async (uid: string) => {
      const { data: admin } = await supabase.rpc("has_role", { _user_id: uid, _role: "admin" });
      nav({ to: admin ? "/admin/readings" : "/account" });
    };
    supabase.auth.getSession().then(({ data }) => { if (data.session) go(data.session.user.id); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { if (s) go(s.user.id); });
    return () => data.subscription.unsubscribe();
  }, [nav]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const { error } = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
    setBusy(false);
    if (error) toast.error(error.message);
    else if (mode === "up") toast.success("Check your email to confirm your account.");
  };
  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
    if (r.error) toast.error("Google sign-in failed");
  };

  return (
    <SiteLayout>
      <PageHero eyebrow="Your account" title={mode === "in" ? "Sign in" : "Create account"} />
      <div className="glass mx-auto max-w-md space-y-4 p-8">
        <button onClick={google} className="w-full rounded-full border border-border px-4 py-3 text-sm hover:bg-foreground/5">Continue with Google</button>
        <form onSubmit={submit} className="space-y-4">
          <input type="email" required placeholder="Email" className="input-mystic" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" required minLength={8} placeholder="Password" className="input-mystic" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button disabled={busy} className="btn-gold w-full disabled:opacity-60">{mode === "in" ? "Sign in" : "Create account"}</button>
        </form>
        <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="w-full text-sm text-muted-foreground hover:text-foreground">{mode === "in" ? "No account? Create one" : "Have an account? Sign in"}</button>
      </div>
    </SiteLayout>
  );
}
