import { useState, useEffect, useCallback } from "react";
import { Loader2, Plus, Trash2, Building2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ErpPageHeader, ErpCard } from "@/components/admin/erp";

interface UserRole { id: string; user_id: string; role: string; }
interface Organization { id: string; name: string; }
interface OrgMember { id: string; organization_id: string; user_id: string; }

const ROLE_OPTIONS = ["admin", "provider", "moderator", "user"] as const;

const erpInput = "w-full h-10 px-3 rounded-lg border border-[#b9b9b9] dark:border-[#3a3f55] bg-white dark:bg-[#1f2636] text-[14px] outline-none focus:border-[#448aff] focus:ring-2 focus:ring-[#448aff]/20 transition";
const addBtn = "flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#1f80f0] hover:bg-[#1a72d8] text-white text-[14px] font-semibold shadow-sm transition-colors shrink-0";

const roleColor: Record<string, string> = {
  admin: "bg-[#e7f1fe] text-[#1f80f0]",
  provider: "bg-[#e6f4ea] text-[#1f9254]",
  moderator: "bg-[#fef0c7] text-[#b54708]",
  user: "bg-[#eef0f3] text-[#677488]",
};

export default function UsersPage() {
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [loading, setLoading] = useState(true);

  const [newUserId, setNewUserId] = useState("");
  const [newRole, setNewRole] = useState<typeof ROLE_OPTIONS[number]>("provider");
  const [memberUserId, setMemberUserId] = useState("");
  const [memberOrgId, setMemberOrgId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const [r, o, m] = await Promise.all([
      supabase.from("user_roles").select("*"),
      supabase.from("organizations").select("id,name").order("name"),
      supabase.from("organization_members" as any).select("*"),
    ]);
    setRoles((r.data as UserRole[]) || []);
    setOrgs((o.data as Organization[]) || []);
    setMembers(((m.data as unknown) as OrgMember[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const assignRole = async () => {
    if (!newUserId.trim()) return toast({ title: "User ID kerak", variant: "destructive" });
    const { error } = await supabase.from("user_roles").insert({ user_id: newUserId.trim(), role: newRole as any });
    if (error) return toast({ title: "Xatolik", description: error.message, variant: "destructive" });
    toast({ title: "Rol berildi" });
    setNewUserId(""); load();
  };
  const removeRole = async (id: string) => {
    const { error } = await supabase.from("user_roles").delete().eq("id", id);
    if (error) return toast({ title: "Xatolik", description: error.message, variant: "destructive" });
    load();
  };
  const addMember = async () => {
    if (!memberUserId.trim() || !memberOrgId) return toast({ title: "User ID va tashkilot kerak", variant: "destructive" });
    const { error } = await supabase.from("organization_members" as any).insert({ user_id: memberUserId.trim(), organization_id: memberOrgId });
    if (error) return toast({ title: "Xatolik", description: error.message, variant: "destructive" });
    toast({ title: "Tashkilotga biriktirildi" });
    setMemberUserId(""); setMemberOrgId(""); load();
  };
  const removeMember = async (id: string) => {
    const { error } = await supabase.from("organization_members" as any).delete().eq("id", id);
    if (error) return toast({ title: "Xatolik", description: error.message, variant: "destructive" });
    load();
  };

  const orgName = (id: string) => orgs.find((o) => o.id === id)?.name || id;

  const th = "text-left px-5 py-3 text-[14px] font-bold text-[#202224] dark:text-white";
  const td = "px-5 py-3 text-[14px] text-[#3a3f4b] dark:text-[#cfd5e0]";

  return (
    <div>
      <ErpPageHeader title="Foydalanuvchilar va rollar" />

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-[#9aa3b2]" /></div>
      ) : (
        <div className="space-y-5">
          {/* Roles */}
          <ErpCard className="p-5">
            <h2 className="text-[16px] font-bold text-[#202224] dark:text-white mb-4">Rollar</h2>
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <input placeholder="User ID (UUID)" value={newUserId} onChange={(e) => setNewUserId(e.target.value)} className={`${erpInput} flex-1 font-mono text-xs`} />
              <Select value={newRole} onValueChange={(v) => setNewRole(v as any)}>
                <SelectTrigger className="w-full sm:w-40 h-10 rounded-lg border-[#b9b9b9]"><SelectValue /></SelectTrigger>
                <SelectContent>{ROLE_OPTIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
              <button onClick={assignRole} className={addBtn}><Plus className="w-4 h-4" /> Qo'shish</button>
            </div>
            {roles.length === 0 ? (
              <div className="text-sm text-[#9aa3b2] py-6 text-center">Rollar yo'q</div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-[#eef0f3] dark:border-[#313d4f]">
                <table className="w-full">
                  <thead><tr className="border-b border-[#eef0f3] dark:border-[#313d4f] bg-[#f8f9fb] dark:bg-[#1f2636]">
                    <th className={th}>User ID</th><th className={th}>Rol</th><th className="px-5 py-3 w-12"></th>
                  </tr></thead>
                  <tbody>
                    {roles.map((r) => (
                      <tr key={r.id} className="border-b border-[#eef0f3] dark:border-[#313d4f] hover:bg-[#f8f9fb] dark:hover:bg-[#1f2636]">
                        <td className={`${td} font-mono text-xs`}>{r.user_id}</td>
                        <td className={td}><span className={`inline-flex px-2.5 py-1 rounded-md text-[12px] font-semibold ${roleColor[r.role] || roleColor.user}`}>{r.role}</span></td>
                        <td className="px-5 py-3 text-right">
                          <button onClick={() => removeRole(r.id)} className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#d92d20] hover:bg-[#fdeaea]"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ErpCard>

          {/* Organization memberships */}
          <ErpCard className="p-5">
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-4 h-4 text-[#677488]" />
              <h2 className="text-[16px] font-bold text-[#202224] dark:text-white">Arendodatorlarni tashkilotlarga biriktirish</h2>
            </div>
            <p className="text-xs text-[#677488] mb-4">
              Faqat «provider» rolidagi foydalanuvchilar uchun. Ular faqat o'z tashkilotlari zallari va so'rovlarini ko'radi.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <input placeholder="User ID (UUID)" value={memberUserId} onChange={(e) => setMemberUserId(e.target.value)} className={`${erpInput} flex-1 font-mono text-xs`} />
              <Select value={memberOrgId} onValueChange={setMemberOrgId}>
                <SelectTrigger className="w-full sm:w-64 h-10 rounded-lg border-[#b9b9b9]"><SelectValue placeholder="Tashkilotni tanlang" /></SelectTrigger>
                <SelectContent>{orgs.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent>
              </Select>
              <button onClick={addMember} className={addBtn}><Plus className="w-4 h-4" /> Biriktirish</button>
            </div>
            {members.length === 0 ? (
              <div className="text-sm text-[#9aa3b2] py-6 text-center">Biriktirishlar yo'q</div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-[#eef0f3] dark:border-[#313d4f]">
                <table className="w-full">
                  <thead><tr className="border-b border-[#eef0f3] dark:border-[#313d4f] bg-[#f8f9fb] dark:bg-[#1f2636]">
                    <th className={th}>Tashkilot</th><th className={th}>User ID</th><th className="px-5 py-3 w-12"></th>
                  </tr></thead>
                  <tbody>
                    {members.map((m) => (
                      <tr key={m.id} className="border-b border-[#eef0f3] dark:border-[#313d4f] hover:bg-[#f8f9fb] dark:hover:bg-[#1f2636]">
                        <td className={`${td} font-medium text-[#202224] dark:text-white`}>{orgName(m.organization_id)}</td>
                        <td className={`${td} font-mono text-xs`}>{m.user_id}</td>
                        <td className="px-5 py-3 text-right">
                          <button onClick={() => removeMember(m.id)} className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#d92d20] hover:bg-[#fdeaea]"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ErpCard>
        </div>
      )}
    </div>
  );
}
