import { Outlet, useNavigate, useLocation, NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/contexts/I18nContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
  Building2, Music, Users, ClipboardList, Package, Landmark, CalendarDays,
  Settings, LogOut, LayoutDashboard, InfoIcon, FileText, BarChart3,
  Search, Moon, Sun, Grid3x3, ChevronDown, ChevronLeft, ChevronRight, Home,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type NavItem = { title: string; url: string; icon: any; badge?: boolean };
type NavGroup = { key: string; label: string; icon: any; items: NavItem[] };

const GROUPS: NavGroup[] = [
  {
    key: "info", label: "Ma'lumot", icon: InfoIcon,
    items: [
      { title: "Zal turlari", url: "/admin/venue-types", icon: Building2 },
      { title: "Xizmat kategoriyalari", url: "/admin/service-types", icon: Music },
      { title: "Xizmatlar / Uskunalar", url: "/admin/service-items", icon: Package },
      // Hozircha yashirilgan (kerak bo'lsa qaytariladi):
      // { title: "Tashkilotlar", url: "/admin/organizations", icon: Landmark },
      // { title: "Foydalanuvchilar", url: "/admin/users", icon: Users },
    ],
  },
  {
    key: "docs", label: "Hujjatlar", icon: FileText,
    items: [
      { title: "So'rovlarni ko'rib chiqish", url: "/admin/provider-requests", icon: ClipboardList, badge: true },
      { title: "Zallarni boshqarish", url: "/admin/provider-venues", icon: Settings },
      { title: "Kalendar", url: "/admin/calendar", icon: CalendarDays },
    ],
  },
  {
    key: "reports", label: "Hisobotlar", icon: BarChart3,
    items: [
      { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
];

const MODULES = ["INV", "ART", "FIN", "HRM", "ORG", "STD", "EVNT", "LMS", "SLOT"];

function HeaderControls() {
  const { lang, setLang } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-2">
      {/* search */}
      <button className="hidden md:flex items-center gap-2 h-9 pl-3 pr-2 rounded-lg border border-[#e5e5e7] dark:border-[#3a3f55] bg-[#f8f9fa] dark:bg-[#1f2636] text-[#677488] hover:border-[#1f80f0]/40 transition-colors">
        <Search className="w-4 h-4" />
        <span className="text-sm">Qidiruv</span>
        <kbd className="ml-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-white dark:bg-[#273142] border border-[#e5e5e7] dark:border-[#3a3f55]">Ctrl + K</kbd>
      </button>

      {/* language */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 h-9 px-3 rounded-lg border border-[#e5e5e7] dark:border-[#3a3f55] hover:border-[#1f80f0]/40 transition-colors text-sm font-medium">
            <span className="text-base leading-none">{lang === "uz" ? "🇺🇿" : "🇬🇧"}</span>
            <span>{lang === "uz" ? "O'zbekcha" : "English"}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-50" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setLang("uz")}>🇺🇿 O'zbekcha</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setLang("en")}>🇬🇧 English</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* theme */}
      <button
        onClick={toggleTheme}
        className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#e5e5e7] dark:border-[#3a3f55] hover:border-[#1f80f0]/40 transition-colors text-[#677488]"
        title={theme === "dark" ? "Light" : "Dark"}
      >
        {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* apps grid */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#e5e5e7] dark:border-[#3a3f55] hover:border-[#1f80f0]/40 transition-colors text-[#677488]">
            <Grid3x3 className="w-4 h-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="text-xs">ERP modullari</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <div className="grid grid-cols-3 gap-1 p-1">
            {MODULES.map((m) => (
              <div
                key={m}
                className={`flex flex-col items-center gap-1 p-2 rounded-md cursor-pointer hover:bg-[#1f80f0]/10 ${m === "SLOT" ? "text-[#1f80f0] font-semibold" : "text-[#677488]"}`}
              >
                <div className="w-8 h-8 rounded-lg bg-[#1f80f0]/10 flex items-center justify-center">
                  <Grid3x3 className="w-4 h-4" />
                </div>
                <span className="text-[10px]">{m}</span>
              </div>
            ))}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* avatar */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="h-9 w-9 rounded-full bg-gradient-to-br from-[#1f80f0] to-[#4480ff] text-white font-semibold flex items-center justify-center ring-2 ring-[#1f80f0]/20">
            S
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>sys_admin</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate("/")}>
            <Home className="w-4 h-4 mr-2" /> Bosh sahifa
          </DropdownMenuItem>
          <DropdownMenuItem onClick={signOut}>
            <LogOut className="w-4 h-4 mr-2" /> Chiqish
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default function AdminLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({ info: true, docs: true, reports: true });
  const [pending, setPending] = useState(0);

  useEffect(() => {
    const load = async () => {
      const { count } = await supabase
        .from("rental_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending");
      setPending(count || 0);
    };
    load();
    const ch = supabase
      .channel("admin-sidebar-counts")
      .on("postgres_changes", { event: "*", schema: "public", table: "rental_requests" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  // auto-expand the group that contains the active route
  useEffect(() => {
    const g = GROUPS.find((grp) => grp.items.some((i) => location.pathname.startsWith(i.url)));
    if (g) setOpen((o) => ({ ...o, [g.key]: true }));
  }, [location.pathname]);

  const sidebarW = collapsed ? "w-[68px]" : "w-[256px]";

  return (
    <div className="erp flex min-h-screen bg-[#f5f6fa] dark:bg-[#25293c] text-[#202224] dark:text-white">
      {/* ===== Sidebar ===== */}
      <aside className={`${sidebarW} relative shrink-0 bg-white dark:bg-[#273142] border-r border-[#e5e5e7] dark:border-[#3a3f55] flex flex-col transition-[width] duration-200`}>
        {/* logo block */}
        <div className="h-[72px] flex items-center gap-2.5 px-4 border-b border-black/5 dark:border-[#3a3f55] shrink-0">
          <img src="/md-logo.png" alt="Madaniyat vazirligi" className="w-10 h-10 object-contain shrink-0" />
          {!collapsed && (
            <div className="leading-tight">
              <div className="text-[18px] font-bold tracking-tight">SLOT</div>
              <div className="text-[11px] text-[#677488]">Kunlik ijara</div>
            </div>
          )}
        </div>

        {/* menu */}
        <nav className="erp-scroll flex-1 overflow-y-auto py-3">
          {GROUPS.map((group) => {
            const Active = group.items.some((i) => location.pathname.startsWith(i.url));
            const isOpen = open[group.key];
            return (
              <div key={group.key} className="px-3 mb-1">
                <button
                  onClick={() => setOpen((o) => ({ ...o, [group.key]: !o[group.key] }))}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors ${
                    Active ? "text-[#1f80f0]" : "text-[#202224] dark:text-white hover:bg-[#f5f6fa] dark:hover:bg-[#1f2636]"
                  }`}
                >
                  <group.icon className="w-[18px] h-[18px] shrink-0" />
                  {!collapsed && <span className="flex-1 text-left text-[15px] font-bold">{group.label}</span>}
                  {!collapsed && (
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                  )}
                </button>

                {isOpen && (
                  <div className={collapsed ? "" : "mt-0.5 space-y-0.5"}>
                    {group.items.map((item) => (
                      <NavLink
                        key={item.url}
                        to={item.url}
                        title={collapsed ? item.title : undefined}
                        className={({ isActive }) =>
                          `${isActive ? "erp-nav-active bg-[#1f80f0]/10 text-[#1f80f0] font-semibold" : "text-[#5a6474] dark:text-[#aeb6c6] hover:bg-[#f5f6fa] dark:hover:bg-[#1f2636]"} relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 ${collapsed ? "justify-center" : "ml-2"} transition-colors`
                        }
                      >
                        <item.icon className="w-[18px] h-[18px] shrink-0" />
                        {!collapsed && <span className="flex-1 text-[14px] truncate">{item.title}</span>}
                        {!collapsed && item.badge && pending > 0 && (
                          <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-[#ef4444] text-white text-[11px] font-bold flex items-center justify-center">
                            {pending}
                          </span>
                        )}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* collapse toggle on the edge */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="absolute -right-3 top-[88px] w-6 h-6 rounded-full bg-white dark:bg-[#273142] border border-[#e5e5e7] dark:border-[#3a3f55] shadow-sm flex items-center justify-center text-[#677488] hover:text-[#1f80f0] hover:border-[#1f80f0]/40 transition-colors z-20"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>

      {/* ===== Main column ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* header */}
        <header className="h-[72px] shrink-0 bg-white dark:bg-[#273142] border-b border-[#e5e5e7] dark:border-[#3a3f55] flex items-center justify-between gap-4 px-6">
          <div className="max-w-[55%] min-w-0">
            <p className="text-[16px] font-semibold truncate">
              Tashkilot — "MADANIYAT VAZIRLIGI" davlat muassasasi
            </p>
            <p className="text-[13px] font-semibold text-[#677488]">Foydalanuvchi — sys_admin</p>
            <p className="text-[13px] font-semibold text-[#677488]">inn — 200936214</p>
          </div>
          <HeaderControls />
        </header>

        {/* content */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
