import AdminShell from "@/components/layout/AdminShell";
import { getActionLogsAction } from "@/actions/admin-actions";
import { Pagination } from "@/components/admin/Pagination";
import { SearchFilter } from "@/components/admin/SearchFilter";
import { ScrollText } from "lucide-react";

interface ActionLog {
  id: string;
  action: string;
  entityType?: string;
  entityId?: string;
  createdAt: string;
  adminUser?: { email?: string };
}

const ENTITY_TYPE_FILTERS = [
  { label: "User", value: "USER" },
  { label: "Brand", value: "BRAND" },
  { label: "Campaign", value: "CAMPAIGN" },
  { label: "Deal", value: "DEAL" },
  { label: "Dispute", value: "DISPUTE" },
  { label: "Influencer", value: "INFLUENCER" },
];

const LIMIT = 30;

function actionColor(action: string) {
  const a = action.toUpperCase();
  if (a.includes("DELETE") || a.includes("CANCEL") || a.includes("REJECT") || a.includes("SUSPEND")) {
    return "text-red-600 dark:text-red-400";
  }
  if (a.includes("CREATE") || a.includes("APPROVE") || a.includes("VERIFY") || a.includes("ACTIVATE")) {
    return "text-emerald-600 dark:text-emerald-400";
  }
  if (a.includes("UPDATE") || a.includes("PATCH") || a.includes("RESOLVE")) {
    return "text-blue-600 dark:text-blue-400";
  }
  return "text-foreground/80";
}

export default async function LogsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt((sp.page as string) || "1", 10));
  const entityType = (sp.entityType as string) || undefined;

  const result = await getActionLogsAction(page, LIMIT, undefined, entityType);
  const logs: ActionLog[] = (result.data as { logs?: ActionLog[] } | undefined)?.logs ?? [];
  const total: number = (result.data as { total?: number } | undefined)?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const extraParams: Record<string, string> = {};
  if (entityType) extraParams.entityType = entityType;

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">Action Logs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total > 0 ? `${total.toLocaleString()} log entries` : "Admin activity audit trail"}
          </p>
        </div>

        <SearchFilter
          showSearch={false}
          filters={[{ key: "entityType", label: "Entity Type", options: ENTITY_TYPE_FILTERS }]}
        />

        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border bg-card">
            <ScrollText className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {entityType ? "No logs match your filter." : "No logs found."}
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden md:table-cell">Admin</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Action</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Entity Type</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Entity ID</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.map((log) => (
                    <tr key={log.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="text-sm text-muted-foreground">{log.adminUser?.email || "System"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-bold ${actionColor(log.action)}`}>
                          {log.action.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {log.entityType ? (
                          <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                            {log.entityType}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/50">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        {log.entityId ? (
                          <span className="text-xs font-mono text-muted-foreground">#{log.entityId.slice(-8)}</span>
                        ) : (
                          <span className="text-muted-foreground/50">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-muted-foreground">
                          {new Date(log.createdAt).toLocaleString(undefined, {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination page={page} totalPages={totalPages} basePath="/logs" extraParams={extraParams} />
          </>
        )}
      </div>
    </AdminShell>
  );
}
