import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const AuthIdentityContext = createContext<{ userId: string | null; loading: boolean }>({ userId: null, loading: true });
export const useAuthIdentity = () => useContext(AuthIdentityContext);

export function AuthIdentityProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<{ userId: string | null; loading: boolean }>({ userId: null, loading: true });
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) setIdentity({ userId: data.user?.id ?? null, loading: false });
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setIdentity({ userId: session?.user.id ?? null, loading: false });
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
      else queryClient.removeQueries({ queryKey: ["spall"] });
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [queryClient, router]);
  return <AuthIdentityContext.Provider value={identity}>{children}</AuthIdentityContext.Provider>;
}