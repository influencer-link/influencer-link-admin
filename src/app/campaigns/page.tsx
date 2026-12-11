import AdminShell from "@/components/layout/AdminShell";
import { getCampaignsAction, updateCampaignStatusAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { SearchFilter } from "@/components/admin/SearchFilter";
import Link from "next/link";
import { Megaphone, ChevronRight, Play, Pause, StopCircle } from "lucide-react";

interface Campaign {
  id: string;
  title: string;
  status: string;
  budgetMin?: number;
  budgetMax?: number;
  currency?: string;
  createdAt: string;
  brand?: { name?: string };
}

const LIMIT = 20;

const STATUS_FILTERS = [
  { label: "Draft", value: "DRAFT" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Paused", value: "PAUSED" },
  { label: "Closed", value: "CLOSED" },
];

export default async function CampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt((sp.page as string) || "1", 10));
  const q = (sp.q as string) || undefined;
  const status = (sp.status as string) || undefined;

  const result = await getCampaignsAction(page, LIMIT, q, status);
  const campaigns: Campaign[] =
    (result.data as { campaigns?: Campaign[] } | undefined)?.campaigns ?? [];
  const total: number = (result.data as { total?: number } | undefined)?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const extraParams: Record<string, string> = {};
  if (q) extraParams.q = q;
  if (status) extraParams.status = status;

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">Campaigns</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total > 0 ? `${total.toLocaleString()} total campaigns` : "Manage platform campaigns"}
          </p>
        </div>

        <SearchFilter
          searchPlaceholder="Search by campaign title…"
          filters={[{ key: "status", label: "Status", options: STATUS_FILTERS }]}
        />

        {campaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border bg-card">
            <Megaphone className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {q || status ? "No campaigns match your filters." : "No campaigns found."}
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Campaign</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden md:table-cell">Brand</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Budget</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Created</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                    <th className="px-6 py-3.5 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Megaphone className="h-4 w-4 text-primary" />
                          </div>
                          <p className="text-sm font-semibold text-foreground line-clamp-1">{campaign.title}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="text-sm text-muted-foreground">{campaign.brand?.name || "—"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={campaign.status} />
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-sm text-muted-foreground">
                          {campaign.budgetMin != null
                            ? `₹${campaign.budgetMin.toLocaleString()} – ₹${campaign.budgetMax?.toLocaleString()}`
                            : "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-sm text-muted-foreground">
                          {new Date(campaign.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {campaign.status !== "PUBLISHED" && (
                            <form action={async () => { "use server"; await updateCampaignStatusAction(campaign.id, "PUBLISHED"); }}>
                              <button type="submit" className="flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20">
                                <Play className="h-3 w-3" /> Publish
                              </button>
                            </form>
                          )}
                          {campaign.status !== "PAUSED" && campaign.status !== "CLOSED" && (
                            <form action={async () => { "use server"; await updateCampaignStatusAction(campaign.id, "PAUSED"); }}>
                              <button type="submit" className="flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700 hover:bg-amber-100 transition-colors dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20">
                                <Pause className="h-3 w-3" /> Pause
                              </button>
                            </form>
                          )}
                          {campaign.status !== "CLOSED" && (
                            <form action={async () => { "use server"; await updateCampaignStatusAction(campaign.id, "CLOSED"); }}>
                              <button type="submit" className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[10px] font-bold text-red-700 hover:bg-red-100 transition-colors dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
                                <StopCircle className="h-3 w-3" /> Close
                              </button>
                            </form>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/campaigns/${campaign.id}`} className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination page={page} totalPages={totalPages} basePath="/campaigns" extraParams={extraParams} />
          </>
        )}
      </div>
    </AdminShell>
  );
}
