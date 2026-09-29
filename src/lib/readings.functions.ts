import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listReadings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { isAdmin: false as const, readings: [] };
    const { data, error } = await context.supabase.from("oracle_readings").select("id, question, sign, reading, created_at").order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error("Could not load readings");
    return { isAdmin: true as const, readings: data ?? [] };
  });

export const deleteReading = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("oracle_readings").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete reading");
    return { ok: true };
  });
