import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

type User = { id: string; email?: string };

export type AppRole = "admin" | "provider" | "moderator" | "user";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [providerOrgIds, setProviderOrgIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = roles.includes("admin");
  const isProvider = roles.includes("provider");
  const isStaff = isAdmin || isProvider || roles.includes("moderator");

  useEffect(() => {
    const loadRoles = async (uid: string) => {
      const { data: r } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", uid);
      const list = ((r as { role: AppRole }[]) || []).map((x) => x.role);
      setRoles(list);

      if (list.includes("provider")) {
        const { data: orgs } = await supabase
          .from("organization_members" as any)
          .select("organization_id")
          .eq("user_id", uid);
        setProviderOrgIds(((orgs as any[]) || []).map((o) => o.organization_id));
      } else {
        setProviderOrgIds([]);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (currentUser) await loadRoles(currentUser.id);
        else { setRoles([]); setProviderOrgIds([]); }
        setLoading(false);
      }
    );

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) await loadRoles(currentUser.id);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setRoles([]);
    setProviderOrgIds([]);
  };

  return { user, isAdmin, isProvider, isStaff, roles, providerOrgIds, loading, signOut };
}
