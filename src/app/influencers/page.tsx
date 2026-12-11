import AdminShell from "@/components/layout/AdminShell";
import { getInfluencersAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { SearchFilter } from "@/components/admin/SearchFilter";
import Link from "next/link";
import { Users2, ChevronRight } from "lucide-react";

interface Influencer {
  id: string;
  email: string;
  status: string;
  createdAt: string;
  influencerProfile?: {
    displayName?: string;
    username?: string;
    avatarUrl?: string;
    totalFollowers?: number;
    weightedEngagementRate?: number;
    categories?: string[];
  };
  socialAccounts?: Array<{ platform: string }>;
}

const LIMIT = 20;

export default async function InfluencersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt((sp.page as string) || "1", 10));
  const q = (sp.q as string) || undefined;

  const result = await getInfluencersAction(page, LIMIT, q);
  const influencers: Influencer[] =
    (result.data as { users?: Influencer[]; influencers?: Influencer[] } | undefined)?.users ??
    (result.data as { users?: Influencer[]; influencers?: Influencer[] } | undefined)?.influencers ?? [];
  const total: number = (result.data as { total?: number } | undefined)?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const extraParams: Record<string, string> = {};
  if (q) extraParams.q = q;

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">Influencers</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {total > 0 ? `${total.toLocaleString()} influencers registered` : "Platform influencers"}
            </p>
          </div>
        </div>

        <SearchFilter searchPlaceholder="Search by name, email, username…" />

        {influencers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border bg-card">
            <Users2 className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {q ? "No influencers match your search." : "No influencers found."}
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Influencer</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden md:table-cell">Email</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Platforms</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Followers</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden xl:table-cell">Eng. Rate</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="px-6 py-3.5 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {influencers.map((influencer) => {
                    const profile = influencer.influencerProfile;
                    const platforms = influencer.socialAccounts ?? [];
                    return (
                      <tr key={influencer.id} className="transition-colors hover:bg-muted/30">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden">
                              {profile?.avatarUrl ? (
                                <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <span className="text-xs font-black text-primary uppercase">
                                  {(profile?.displayName || influencer.email).charAt(0)}
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-foreground">
                                {profile?.displayName || influencer.email.split("@")[0]}
                              </p>
                              {profile?.username && (
                                <p className="text-xs text-muted-foreground">@{profile.username}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 hidden md:table-cell">
                          <span className="text-sm text-muted-foreground">{influencer.email}</span>
                        </td>
                        <td className="px-6 py-4 hidden lg:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {platforms.map((p) => (
                              <span key={p.platform} className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                                {p.platform}
                              </span>
                            ))}
                            {platforms.length === 0 && <span className="text-xs text-muted-foreground/50">—</span>}
                          </div>
                        </td>
                        <td className="px-6 py-4 hidden lg:table-cell">
                          <span className="text-sm font-bold text-foreground">
                            {profile?.totalFollowers != null ? profile.totalFollowers.toLocaleString() : "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4 hidden xl:table-cell">
                          <span className="text-sm text-foreground/80">
                            {profile?.weightedEngagementRate != null
                              ? `${(profile.weightedEngagementRate * 100).toFixed(1)}%`
                              : "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={influencer.status} />
                        </td>
                        <td className="px-4 py-4">
                          <Link href={`/influencers/${influencer.id}`} className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination page={page} totalPages={totalPages} basePath="/influencers" extraParams={extraParams} />
          </>
        )}
      </div>
    </AdminShell>
  );
}
