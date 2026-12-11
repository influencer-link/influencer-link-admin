import AdminShell from "@/components/layout/AdminShell";
import { getDealsAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { SearchFilter } from "@/components/admin/SearchFilter";
import Link from "next/link";
import { CreditCard, ChevronRight } from "lucide-react";

interface Deal {
  id: string;
  status: string;
  agreedAmount?: number;
  currency?: string;
  createdAt: string;
  brand?: { name?: string };
  influencerUser?: { email?: string; influencerProfile?: { displayName?: string } };
}

const LIMIT = 20;

const STATUS_FILTERS = [
  { label: "Negotiating", value: "NEGOTIATING" },
  { label: "Agreed", value: "AGREED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Disputed", value: "DISPUTED" },
];

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt((sp.page as string) || "1", 10));
  const status = (sp.status as string) || undefined;

  const result = await getDealsAction(page, LIMIT, status);
  const deals: Deal[] = (result.data as { deals?: Deal[] } | undefined)?.deals ?? [];
  const total: number = (result.data as { total?: number } | undefined)?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const extraParams: Record<string, string> = {};
  if (status) extraParams.status = status;

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">Deals Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total > 0 ? `${total.toLocaleString()} total deals` : "Monitor active deals"}
          </p>
        </div>

        <SearchFilter
          showSearch={false}
          filters={[{ key: "status", label: "Status", options: STATUS_FILTERS }]}
        />

        {deals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border bg-card">
            <CreditCard className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {status ? "No deals match your filter." : "No deals found."}
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Deal ID</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden md:table-cell">Brand</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Influencer</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Amount</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden xl:table-cell">Created</th>
                    <th className="px-6 py-3.5 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {deals.map((deal) => {
                    const influencerName =
                      deal.influencerUser?.influencerProfile?.displayName ||
                      deal.influencerUser?.email?.split("@")[0] ||
                      "—";
                    return (
                      <tr key={deal.id} className="transition-colors hover:bg-muted/30">
                        <td className="px-6 py-4">
                          <span className="text-xs font-black text-muted-foreground font-mono">#{deal.id.slice(-8)}</span>
                        </td>
                        <td className="px-6 py-4 hidden md:table-cell">
                          <span className="text-sm text-foreground/80">{deal.brand?.name || "—"}</span>
                        </td>
                        <td className="px-6 py-4 hidden lg:table-cell">
                          <span className="text-sm text-muted-foreground">{influencerName}</span>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={deal.status} />
                        </td>
                        <td className="px-6 py-4 hidden lg:table-cell">
                          <span className="text-sm font-bold text-foreground">
                            {deal.agreedAmount != null
                              ? `₹${deal.agreedAmount.toLocaleString()}`
                              : "TBD"}
                          </span>
                        </td>
                        <td className="px-6 py-4 hidden xl:table-cell">
                          <span className="text-sm text-muted-foreground">
                            {new Date(deal.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <Link href={`/deals/${deal.id}`} className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination page={page} totalPages={totalPages} basePath="/deals" extraParams={extraParams} />
          </>
        )}
      </div>
    </AdminShell>
  );
}
