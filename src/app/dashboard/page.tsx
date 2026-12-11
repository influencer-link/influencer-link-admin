import AdminShell from "@/components/layout/AdminShell";
import { getAdminOverviewAction, getDisputesAction, getPendingVerificationsAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import {
  Users, Target, Activity, ShieldAlert, TrendingUp,
  ArrowUpRight, ArrowRight, MessageSquare,
} from "lucide-react";

interface GrowthData { name: string; total: number }
interface Dispute { id: string; status: string; reason: string; dealId: string; openedAt: string }
interface Overview {
  totalInfluencers?: number;
  totalBrands?: number;
  totalCampaigns?: number;
  pendingVerifications?: number;
  growthData?: GrowthData[];
}

export default async function DashboardPage() {
  const [overview, disputesResult] = await Promise.all([
    getAdminOverviewAction() as Promise<Overview | null>,
    getDisputesAction(1, 5),
  ]);

  const openDisputes = (
    (disputesResult.data as { disputes?: Dispute[] } | undefined)?.disputes ?? []
  ).filter((d) => d.status !== "RESOLVED" && d.status !== "CLOSED").slice(0, 5);

  const stats = [
    { label: "Total Influencers", value: overview?.totalInfluencers ?? 0, icon: Users, colorClass: "text-blue-600 dark:text-blue-400", bgClass: "bg-blue-50 dark:bg-blue-500/10", href: "/influencers" },
    { label: "Total Brands", value: overview?.totalBrands ?? 0, icon: Target, colorClass: "text-purple-600 dark:text-purple-400", bgClass: "bg-purple-50 dark:bg-purple-500/10", href: "/brands" },
    { label: "Active Campaigns", value: overview?.totalCampaigns ?? 0, icon: Activity, colorClass: "text-emerald-600 dark:text-emerald-400", bgClass: "bg-emerald-50 dark:bg-emerald-500/10", href: "/campaigns" },
    { label: "Pending Verifications", value: overview?.pendingVerifications ?? 0, icon: ShieldAlert, colorClass: "text-amber-600 dark:text-amber-400", bgClass: "bg-amber-50 dark:bg-amber-500/10", href: "/verifications" },
  ];

  const growthData: GrowthData[] = overview?.growthData ?? [];

  return (
    <AdminShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">Overview</h1>
            <p className="mt-1 text-muted-foreground text-sm">Real-time platform metrics and activity.</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-muted px-4 py-2 text-xs font-bold text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            System Online
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="group relative rounded-2xl border border-border bg-card p-5 transition-all hover:bg-muted/30 hover:shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className={`rounded-xl p-2.5 ${stat.bgClass}`}>
                  <stat.icon className={`h-5 w-5 ${stat.colorClass}`} />
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground/40 transition-colors group-hover:text-muted-foreground" />
              </div>
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
                <h3 className="mt-1.5 text-3xl font-black text-foreground">
                  {stat.value.toLocaleString()}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Growth chart */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-base font-bold text-foreground">Growth Analytics (Last 6 Months)</h2>
            </div>
            {growthData.length > 0 ? (
              <div className="h-[280px] rounded-2xl border border-border bg-card p-6 flex items-end justify-between gap-3">
                {growthData.map((data, i) => {
                  const maxVal = Math.max(...growthData.map((d) => d.total), 5);
                  const heightPercent = Math.max((data.total / maxVal) * 100, 2);
                  return (
                    <div key={i} className="flex flex-col items-center justify-end h-full w-full group">
                      <div className="relative flex w-full max-w-[60px] flex-col items-center justify-end h-full">
                        <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-foreground text-background text-xs font-bold px-2.5 py-1.5 rounded-lg whitespace-nowrap pointer-events-none">
                          {data.total} Signups
                        </div>
                        <div
                          className="w-full bg-primary/20 group-hover:bg-primary/40 rounded-t-xl transition-all duration-500 border-t border-primary/50"
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="mt-3 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{data.name}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-[280px] rounded-2xl border border-dashed border-border bg-card flex items-center justify-center text-sm text-muted-foreground">
                No growth data available
              </div>
            )}
          </div>

          {/* Recent open disputes */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-red-500" />
                <h2 className="text-base font-bold text-foreground">Open Disputes</h2>
              </div>
              <Link href="/disputes" className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 transition-colors">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {openDisputes.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-6 text-center">
                <p className="text-sm text-muted-foreground">No open disputes</p>
              </div>
            ) : (
              <div className="space-y-2">
                {openDisputes.map((dispute) => (
                  <Link
                    key={dispute.id}
                    href={`/disputes/${dispute.id}`}
                    className="block rounded-xl border border-border bg-card p-4 transition-all hover:bg-muted/30"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="text-xs font-black text-muted-foreground font-mono">#{dispute.id.slice(-6)}</span>
                      <StatusBadge status={dispute.status} />
                    </div>
                    <p className="text-sm text-foreground/80 line-clamp-2">{dispute.reason}</p>
                    <p className="mt-2 text-[10px] font-bold text-muted-foreground uppercase">
                      {new Date(dispute.openedAt).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
