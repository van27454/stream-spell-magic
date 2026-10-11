import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMyAccount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const [p, r, t] = await Promise.all([
      sb.from("profiles").select("display_name, sign, coins").eq("id", context.userId).maybeSingle(),
      sb.from("oracle_readings").select("id, question, sign, reading, kind, cards, created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(200),
      sb.from("coin_transactions").select("id, amount, reason, created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(50),
    ]);
    if (p.error || r.error || t.error) throw new Error("Could not load your account");
    return { profile: p.data ?? { display_name: null, sign: null, coins: 0 }, readings: r.data ?? [], transactions: t.data ?? [] };
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ display_name: z.string().trim().max(60), sign: z.string().max(20) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").update({ display_name: data.display_name || null, sign: data.sign || null }).eq("id", context.userId);
    if (error) throw new Error("Could not save");
    return { ok: true };
  });
