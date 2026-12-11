import AdminShell from "@/components/layout/AdminShell";
import { getDisputesAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { SearchFilter } from "@/components/admin/SearchFilter";
import Link from "next/link";
import { MessageSquare, ChevronRight } from "lucide-react";

interface Dispute {
  id: string;
  status: string;
  reason: string;
  dealId: string;
  openedAt: string;
  raisedByRole: string;
  deal?: {
    brand?: { name?: string };
    influencerUser?: {
      email?: string;
      influencerProfile?: { displayName?: string | null };
    };
  };
}

const LIMIT = 20;

const STATUS_FILTERS = [
  { label: "Open", value: "OPEN" },
  { label: "Under review", value: "UNDER_REVIEW" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Closed", value: "CLOSED" },
];

export default async function DisputesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt((sp.page as string) || "1", 10));
  const status = (sp.status as string) || undefined;

  const result = await getDisputesAction(page, LIMIT, status);
  const disputes: Dispute[] =
    (result.data as { disputes?: Dispute[] } | undefined)?.disputes ?? [];
  const total: number = (result.data as { total?: number } | undefined)?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const extraParams: Record<string, string> = {};
  if (status) extraParams.status = status;

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">Disputes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total > 0 ? `${total.toLocaleString()} total disputes` : "Review and resolve platform disputes"}
          </p>
        </div>

        <SearchFilter
          showSearch={false}
          filters={[{ key: "status", label: "Status", options: STATUS_FILTERS }]}
        />

        {disputes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border bg-card">
            <MessageSquare className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {status ? "No disputes match your filter." : "No disputes found."}
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">ID</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Reason</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Raised By</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden md:table-cell">Deal</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Opened</th>
                    <th className="px-6 py-3.5 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {disputes.map((dispute) => (
                    <tr key={dispute.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-6 py-4">
                        <span className="text-xs font-black text-muted-foreground font-mono">#{dispute.id.slice(-6)}</span>
                      </td>
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-sm text-foreground/80 truncate">{dispute.reason}</p>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-sm text-foreground">
                          {dispute.raisedByRole === "INFLUENCER"
                            ? dispute.deal?.influencerUser?.influencerProfile?.displayName ||
                              dispute.deal?.influencerUser?.email ||
                              "Influencer"
                            : dispute.deal?.brand?.name || "Brand"}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {dispute.raisedByRole === "INFLUENCER"
                            ? "Influencer"
                            : "Brand"}{" "}
                          raised this dispute
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={dispute.status} />
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <Link href={`/deals/${dispute.dealId}`} className="text-xs font-black text-primary hover:underline font-mono">
                          #{dispute.dealId.slice(-8)}
                        </Link>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-sm text-muted-foreground">
                          {new Date(dispute.openedAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/disputes/${dispute.id}`} className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination page={page} totalPages={totalPages} basePath="/disputes" extraParams={extraParams} />
          </>
        )}
      </div>
    </AdminShell>
  );
}
