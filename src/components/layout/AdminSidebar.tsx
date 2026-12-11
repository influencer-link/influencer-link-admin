"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ShieldCheck, Megaphone, Users, Users2,
  LogOut, Zap, CreditCard, MessageSquare, Briefcase, ScrollText, Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminLogoutAction } from "@/actions/admin-actions";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/verifications", label: "Verifications", icon: ShieldCheck },
  { href: "/users", label: "Users", icon: Users },
  { href: "/influencers", label: "Influencers", icon: Users2 },
  { href: "/brands", label: "Brands", icon: Briefcase },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/deals", label: "Deals", icon: CreditCard },
  { href: "/disputes", label: "Disputes", icon: MessageSquare },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/logs", label: "Action Logs", icon: ScrollText },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  const handleLogout = async () => {
    await adminLogoutAction();
  };

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-full w-72 flex-col border-r border-border bg-card/80 backdrop-blur-xl transition-all">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-border px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/30">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <span className="block text-sm font-black uppercase tracking-widest text-foreground">InfluenceHub</span>
            <span className="block text-[10px] font-semibold text-primary/70 uppercase tracking-tight">Control Center</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-150",
                active
                  ? "gradient-brand text-white shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-muted-foreground group-hover:text-foreground")} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="border-t border-border px-3 py-4">
        <button
          onClick={handleLogout}
          className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
