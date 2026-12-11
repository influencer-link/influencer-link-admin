import AdminShell from "@/components/layout/AdminShell";
import { getUserAction, updateUserStatusAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import {
  ChevronLeft, Users, Mail, Calendar, CheckCircle2, XCircle,
  AlertTriangle, Globe, Tag, Wifi, BarChart2, Star, DollarSign,
} from "lucide-react";
import { notFound } from "next/navigation";

interface SocialAccount {
  id: string;
  platform: string;
  handle?: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
  engagementRate?: number;
  lastSyncAt?: string;
  isActive?: boolean;
  metaDetail?: { pageId?: string; instagramAccountId?: string };
  youtubeDetail?: { channelId?: string; subscriberCount?: number; videoCount?: number; viewCount?: number };
}

interface InfluencerRate {
  id: string;
  serviceType: string;
  platforms: string[];
  basePriceInr: number;
}

interface MetricSnapshot {
  totalFollowers?: number;
  weightedEngagementRate?: number;
  metaFollowers?: number;
  youtubeSubscribers?: number;
  metaEngagementRate?: number;
  youtubeEngagementRate?: number;
  updatedAt?: string;
}

interface InfluencerProfile {
  displayName?: string;
  username?: string;
  bio?: string;
  categories?: string[];
  country?: string;
  city?: string;
  avatarUrl?: string;
  avgEngagementRate?: number;
  portfolioCount?: number;
  onboarding?: { canAccessDashboard?: boolean };
}

interface UserDetail {
  id: string;
  email: string;
  status: string;
  createdAt: string;
  role?: string;
  influencerProfile?: InfluencerProfile;
  influencerMetricSnapshot?: MetricSnapshot;
  influencerRates?: InfluencerRate[];
  socialAccounts?: SocialAccount[];
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-black text-foreground">{value}</p>
    </div>
  );
}

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getUserAction(id);

  if (!result.success || !result.data) notFound();

  const user = (result.data as { user?: UserDetail } | undefined)?.user ?? (result.data as UserDetail);
  const profile = user.influencerProfile;
  const metrics = user.influencerMetricSnapshot;
  const rates = user.influencerRates ?? [];
  const socials = user.socialAccounts ?? [];

  return (
    <AdminShell>
      <div className="space-y-6 max-w-5xl">
        {/* Back */}
        <div className="flex items-center gap-4">
          <Link href="/users" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground uppercase">User Detail</h1>
            <p className="text-xs text-muted-foreground font-mono">{user.id}</p>
          </div>
        </div>

        {/* Identity card */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-start gap-5">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center overflow-hidden">
              {profile?.avatarUrl ? (
                <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <Users className="h-7 w-7 text-primary" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-black text-foreground">
                  {profile?.displayName || user.email.split("@")[0]}
                </h2>
                {profile?.username && (
                  <span className="text-sm text-muted-foreground">@{profile.username}</span>
                )}
                <StatusBadge status={user.status} />
                {user.role && (
                  <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {user.role}
                  </span>
                )}
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 shrink-0" /> {user.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0" />
                  Joined {new Date(user.createdAt).toLocaleDateString()}
                </div>
                {profile?.country && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Globe className="h-4 w-4 shrink-0" />
                    {[profile.city, profile.country].filter(Boolean).join(", ")}
                  </div>
                )}
                {profile?.onboarding?.canAccessDashboard !== undefined && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Onboarding: {profile.onboarding.canAccessDashboard ? "Complete" : "Incomplete"}
                  </div>
                )}
              </div>
            </div>
          </div>

          {profile?.bio && (
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Bio</p>
              <p className="text-sm text-foreground/80">{profile.bio}</p>
            </div>
          )}

          {profile?.categories && profile.categories.length > 0 && (
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Categories</p>
              <div className="flex flex-wrap gap-2">
                {profile.categories.map((cat) => (
                  <span key={cat} className="flex items-center gap-1.5 rounded-lg border border-border bg-muted px-3 py-1 text-xs font-bold text-foreground/80">
                    <Tag className="h-3 w-3" /> {cat}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Metrics snapshot */}
        {metrics && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <BarChart2 className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Performance Metrics</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <Stat label="Total Followers" value={(metrics.totalFollowers ?? 0).toLocaleString()} />
              <Stat label="Weighted Eng." value={metrics.weightedEngagementRate != null ? `${(metrics.weightedEngagementRate * 100).toFixed(2)}%` : "—"} />
              <Stat label="Meta Followers" value={(metrics.metaFollowers ?? 0).toLocaleString()} />
              <Stat label="Meta Eng." value={metrics.metaEngagementRate != null ? `${(metrics.metaEngagementRate * 100).toFixed(2)}%` : "—"} />
              <Stat label="YT Subscribers" value={(metrics.youtubeSubscribers ?? 0).toLocaleString()} />
              <Stat label="YT Eng." value={metrics.youtubeEngagementRate != null ? `${(metrics.youtubeEngagementRate * 100).toFixed(2)}%` : "—"} />
            </div>
            {metrics.updatedAt && (
              <p className="mt-3 text-[10px] text-muted-foreground">
                Last updated: {new Date(metrics.updatedAt).toLocaleString()}
              </p>
            )}
          </div>
        )}

        {/* Social accounts */}
        {socials.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <Wifi className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Social Accounts</h3>
            </div>
            <div className="space-y-3">
              {socials.map((acc) => (
                <div key={acc.id} className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        {acc.platform}
                      </span>
                      <span className="text-sm font-semibold text-foreground">{acc.handle || "—"}</span>
                      {acc.isActive !== undefined && (
                        <span className={`text-[10px] font-bold ${acc.isActive ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`}>
                          {acc.isActive ? "Active" : "Inactive"}
                        </span>
                      )}
                    </div>
                    {acc.lastSyncAt && (
                      <span className="text-xs text-muted-foreground">
                        Synced {new Date(acc.lastSyncAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {acc.followerCount !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Followers</p>
                        <p className="text-sm font-bold text-foreground">{acc.followerCount.toLocaleString()}</p>
                      </div>
                    )}
                    {acc.followingCount !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Following</p>
                        <p className="text-sm font-bold text-foreground">{acc.followingCount.toLocaleString()}</p>
                      </div>
                    )}
                    {acc.postCount !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Posts</p>
                        <p className="text-sm font-bold text-foreground">{acc.postCount.toLocaleString()}</p>
                      </div>
                    )}
                    {acc.engagementRate !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Eng. Rate</p>
                        <p className="text-sm font-bold text-foreground">{(acc.engagementRate * 100).toFixed(2)}%</p>
                      </div>
                    )}
                    {acc.youtubeDetail?.subscriberCount !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Subscribers</p>
                        <p className="text-sm font-bold text-foreground">{acc.youtubeDetail.subscriberCount.toLocaleString()}</p>
                      </div>
                    )}
                    {acc.youtubeDetail?.videoCount !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Videos</p>
                        <p className="text-sm font-bold text-foreground">{acc.youtubeDetail.videoCount.toLocaleString()}</p>
                      </div>
                    )}
                    {acc.youtubeDetail?.viewCount !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Total Views</p>
                        <p className="text-sm font-bold text-foreground">{acc.youtubeDetail.viewCount.toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rates */}
        {rates.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <DollarSign className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Content Rates</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {rates.map((rate) => (
                <div key={rate.id} className="rounded-xl border border-border bg-muted/30 px-4 py-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                      {rate.serviceType.replace(/_/g, " ")}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {rate.platforms.map((p) => (
                        <span key={p} className="text-[9px] font-bold text-muted-foreground border border-border px-1 py-0.5 rounded">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-lg font-black text-foreground">₹{rate.basePriceInr.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status management */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5">Status Management</h3>
          <div className="flex flex-wrap gap-3">
            {user.status !== "ACTIVE" && (
              <form action={async () => { "use server"; await updateUserStatusAction(user.id, "ACTIVE"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20">
                  <CheckCircle2 className="h-4 w-4" /> Activate Account
                </button>
              </form>
            )}
            {user.status !== "SUSPENDED" && (
              <form action={async () => { "use server"; await updateUserStatusAction(user.id, "SUSPENDED"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-2.5 text-sm font-bold text-amber-700 transition-colors hover:bg-amber-100 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20">
                  <AlertTriangle className="h-4 w-4" /> Suspend Account
                </button>
              </form>
            )}
            {user.status !== "DELETED" && (
              <form action={async () => { "use server"; await updateUserStatusAction(user.id, "DELETED"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-700 transition-colors hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
                  <XCircle className="h-4 w-4" /> Delete Account
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
