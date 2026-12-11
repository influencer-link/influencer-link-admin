import AdminShell from "@/components/layout/AdminShell";
import { getUsersAction, updateUserStatusAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { SearchFilter } from "@/components/admin/SearchFilter";
import Link from "next/link";
import { Users, CheckCircle2, XCircle, AlertTriangle, ChevronRight } from "lucide-react";

interface User {
  id: string;
  email: string;
  status: string;
  createdAt: string;
  influencerProfile?: { displayName?: string; avatarUrl?: string };
}

const LIMIT = 20;

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt((sp.page as string) || "1", 10));
  const q = (sp.q as string) || undefined;

  const result = await getUsersAction(page, LIMIT, q);
  const users: User[] = (result.data as { users?: User[] } | undefined)?.users ?? [];
  const total: number = (result.data as { total?: number } | undefined)?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const extraParams: Record<string, string> = {};
  if (q) extraParams.q = q;

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">
              User Directory
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {total > 0 ? `${total.toLocaleString()} total users` : "Manage platform users"}
            </p>
          </div>
        </div>

        {/* Search */}
        <SearchFilter searchPlaceholder="Search by name or email…" />

        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border bg-card">
            <Users className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {q ? "No users match your search." : "No users found."}
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">User</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden md:table-cell">Email</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Joined</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                    <th className="px-6 py-3.5 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user) => (
                    <tr key={user.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden">
                            {user.influencerProfile?.avatarUrl ? (
                              <img src={user.influencerProfile.avatarUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-xs font-black text-primary uppercase">
                                {(user.influencerProfile?.displayName || user.email).charAt(0)}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              {user.influencerProfile?.displayName || user.email.split("@")[0]}
                            </p>
                            <p className="text-xs text-muted-foreground hidden sm:block md:hidden">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="text-sm text-muted-foreground">{user.email}</span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={user.status} />
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-sm text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {user.status !== "ACTIVE" && (
                            <form action={async () => { "use server"; await updateUserStatusAction(user.id, "ACTIVE"); }}>
                              <button type="submit" className="flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20">
                                <CheckCircle2 className="h-3 w-3" /> Activate
                              </button>
                            </form>
                          )}
                          {user.status !== "SUSPENDED" && (
                            <form action={async () => { "use server"; await updateUserStatusAction(user.id, "SUSPENDED"); }}>
                              <button type="submit" className="flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700 hover:bg-amber-100 transition-colors dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20">
                                <AlertTriangle className="h-3 w-3" /> Suspend
                              </button>
                            </form>
                          )}
                          {user.status !== "DELETED" && (
                            <form action={async () => { "use server"; await updateUserStatusAction(user.id, "DELETED"); }}>
                              <button type="submit" className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[10px] font-bold text-red-700 hover:bg-red-100 transition-colors dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
                                <XCircle className="h-3 w-3" /> Delete
                              </button>
                            </form>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/users/${user.id}`} className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination page={page} totalPages={totalPages} basePath="/users" extraParams={extraParams} />
          </>
        )}
      </div>
    </AdminShell>
  );
}
