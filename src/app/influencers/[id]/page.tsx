import AdminShell from "@/components/layout/AdminShell";
import { getInfluencerAction, updateUserStatusAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import {
  ChevronLeft, Users2, Mail, Calendar, CheckCircle2, XCircle, AlertTriangle,
  Globe, Tag, Wifi, BarChart3, DollarSign, ImageIcon, CreditCard,
  Share2, Video, Star, Languages, Layers, Eye, ThumbsUp, MessageCircle,
  TrendingUp, Clock, Link as LinkIcon,
} from "lucide-react";
import { notFound } from "next/navigation";

interface SocialAccount {
  id: string;
  platform: string;
  status: string;
  followersCount?: number;
  mediaCount?: number;
  connectedAt?: string;
  lastSyncAt?: string;
  metaDetail?: {
    instagramHandle?: string;
    instagramName?: string;
    pageName?: string;
    accountType?: string;
    isBusinessAccount?: boolean;
    isCreatorAccount?: boolean;
    canReadInsights?: boolean;
    latestMedia?: unknown[];
  };
  youtubeDetail?: {
    channelTitle?: string;
    channelCustomUrl?: string;
    channelDescription?: string;
    channelCountry?: string;
    subscriberCount?: number;
    videoCount?: number;
    totalViewCount?: string;
    topicCategories?: string[];
    latestVideos?: unknown[];
  };
}

interface InfluencerRate {
  id: string;
  platforms: string[];
  serviceType: string;
  serviceDescription?: string;
  deliverablesSummary?: string;
  customQuoteAllowed?: boolean;
  basePriceInr: number;
  deliveryDays?: number;
  revisionsIncluded?: number;
  samples?: Array<{ id: string; mediaType: string; mediaUrl: string; title?: string }>;
}

interface PortfolioItem {
  id: string;
  platform: string;
  url: string;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  publishedAt?: string;
  isPinned?: boolean;
  source?: string;
  metricsSnapshot?: Record<string, unknown>;
}

interface MetricSnapshot {
  totalFollowers?: number;
  totalMediaCount?: number;
  weightedEngagementRate?: number;
  connectedPlatforms?: string[];
  metaFollowers?: number;
  metaMediaCount?: number;
  metaAvgLikes?: number;
  metaAvgComments?: number;
  metaEngagementRate?: number;
  ytSubscribers?: number;
  ytVideoCount?: number;
  ytTotalViews?: string;
  ytAvgViews?: number;
  ytAvgLikes?: number;
  ytAvgComments?: number;
  ytEngagementRateByViews?: number;
  ytEngagementRateBySubscribers?: number;
  ytImpressions?: number;
  ytImpressionCtr?: number;
  ytEstMinutesWatched?: number;
  ytAvgViewDuration?: number;
  ytAvgViewPercentage?: number;
  ytSubscribersGained?: number;
  ytSubscribersLost?: number;
  ytTopCountries?: unknown;
  ytAgeGenderBreakdown?: unknown;
  lastComputedAt?: string;
  metaLastSyncAt?: string;
  ytLastSyncAt?: string;
}

interface InfluencerProfile {
  displayName?: string;
  username?: string;
  bio?: string;
  categories?: string[];
  niches?: string[];
  country?: string;
  location?: string;
  primaryLanguage?: string;
  additionalLanguages?: string[];
  avatarUrl?: string;
  avgEngagementRate?: number;
  isVerified?: boolean;
  isDiscoverable?: boolean;
  followerBucket?: string;
  fakeFollowerScore?: number;
  portfolioCompletionPercent?: number;
  profileCompletionPercent?: number;
  onboardingCompleted?: boolean;
  onboardingWizardStep?: number;
}

interface RecentDeal {
  id: string;
  status: string;
  agreedAmount?: number;
  currency?: string;
  createdAt: string;
  brand?: { id: string; name: string };
  campaign?: { id: string; title: string };
}

interface InfluencerDetail {
  id: string;
  email: string;
  status: string;
  createdAt: string;
  lastLoginAt?: string;
  influencerProfile?: InfluencerProfile;
  influencerMetricSnapshot?: MetricSnapshot;
  socialAccounts?: SocialAccount[];
  portfolioItems?: PortfolioItem[];
  influencerRates?: InfluencerRate[];
  deals?: RecentDeal[];
  _count?: {
    deals?: number;
    portfolioItems?: number;
    influencerRates?: number;
    disputesRaised?: number;
    brandShortlists?: number;
  };
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-black text-foreground">{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

function SectionHeader({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <Icon className="h-4 w-4 text-primary" />
      <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">{label}</h3>
    </div>
  );
}

export default async function InfluencerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getInfluencerAction(id);
  if (!result.success || !result.data) notFound();

  const raw = result.data as { user?: InfluencerDetail } | InfluencerDetail;
  const influencer = (raw as { user?: InfluencerDetail }).user ?? (raw as InfluencerDetail);

  const profile = influencer.influencerProfile;
  const metrics = influencer.influencerMetricSnapshot;
  const socials = influencer.socialAccounts ?? [];
  const portfolio = influencer.portfolioItems ?? [];
  const rates = influencer.influencerRates ?? [];
  const recentDeals = influencer.deals ?? [];
  const counts = influencer._count ?? {};

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Back */}
        <div className="flex items-center gap-4">
          <Link href="/influencers" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Influencer Detail</h1>
            <p className="text-xs text-muted-foreground font-mono">{influencer.id}</p>
          </div>
        </div>

        {/* Identity */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-start gap-5">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center overflow-hidden">
              {profile?.avatarUrl ? (
                <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <Users2 className="h-7 w-7 text-primary" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-black text-foreground">{profile?.displayName || influencer.email.split("@")[0]}</h2>
                {profile?.username && <span className="text-sm text-muted-foreground">@{profile.username}</span>}
                <StatusBadge status={influencer.status} />
                {profile?.isVerified && (
                  <span className="flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400">
                    <CheckCircle2 className="h-3 w-3" /> Verified
                  </span>
                )}
                {profile?.followerBucket && (
                  <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground uppercase">{profile.followerBucket}</span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 shrink-0" /> {influencer.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0" /> Joined {new Date(influencer.createdAt).toLocaleDateString()}
                </div>
                {influencer.lastLoginAt && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 shrink-0" /> Last login {new Date(influencer.lastLoginAt).toLocaleDateString()}
                  </div>
                )}
                {(profile?.country || profile?.location) && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Globe className="h-4 w-4 shrink-0" />
                    {[profile.location, profile.country].filter(Boolean).join(", ")}
                  </div>
                )}
                {profile?.primaryLanguage && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Languages className="h-4 w-4 shrink-0" />
                    {[profile.primaryLanguage, ...(profile.additionalLanguages ?? [])].join(", ")}
                  </div>
                )}
                {profile?.onboardingCompleted !== undefined && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Onboarding: {profile.onboardingCompleted ? "Complete" : `Step ${profile.onboardingWizardStep ?? 0}`}
                  </div>
                )}
                {profile?.isDiscoverable !== undefined && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="h-4 w-4 shrink-0" />
                    {profile.isDiscoverable ? "Discoverable" : "Hidden from search"}
                  </div>
                )}
              </div>

              {/* Progress bars */}
              {profile?.profileCompletionPercent !== undefined && (
                <div className="mt-4 flex flex-wrap gap-4">
                  <div className="flex-1 min-w-[160px]">
                    <div className="flex justify-between mb-1">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">Profile</span>
                      <span className="text-[10px] text-foreground font-bold">{profile.profileCompletionPercent}%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${profile.profileCompletionPercent}%` }} />
                    </div>
                  </div>
                  {(() => {
                    const portfolioPct = Math.min(100, Math.round((portfolio.length / 5) * 100));
                    return (
                      <div className="flex-1 min-w-[160px]">
                        <div className="flex justify-between mb-1">
                          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">Portfolio</span>
                          <span className="text-[10px] text-foreground font-bold">{portfolioPct}% ({portfolio.length}/5 items)</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${portfolioPct}%` }} />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>

          {profile?.bio && (
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Bio</p>
              <p className="text-sm text-foreground/80">{profile.bio}</p>
            </div>
          )}

          {((profile?.categories?.length ?? 0) > 0 || (profile?.niches?.length ?? 0) > 0) && (
            <div className="mt-5 border-t border-border pt-5 space-y-3">
              {(profile?.categories?.length ?? 0) > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Categories</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile!.categories!.map((c) => (
                      <span key={c} className="flex items-center gap-1 rounded-lg border border-border bg-muted px-2.5 py-1 text-xs font-semibold text-foreground/80">
                        <Tag className="h-3 w-3" /> {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(profile?.niches?.length ?? 0) > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Niches</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile!.niches!.map((n) => (
                      <span key={n} className="rounded-lg border border-border bg-muted px-2.5 py-1 text-xs font-semibold text-foreground/80">{n}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Activity counts */}
        {Object.keys(counts).length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {counts.deals !== undefined && <StatCard label="Total Deals" value={counts.deals} />}
            {counts.portfolioItems !== undefined && <StatCard label="Portfolio" value={counts.portfolioItems} />}
            {counts.influencerRates !== undefined && <StatCard label="Rate Cards" value={counts.influencerRates} />}
            {counts.disputesRaised !== undefined && <StatCard label="Disputes Raised" value={counts.disputesRaised} />}
            {counts.brandShortlists !== undefined && <StatCard label="Shortlisted By" value={counts.brandShortlists} />}
          </div>
        )}

        {/* Performance metrics */}
        {metrics && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <SectionHeader icon={BarChart3} label="Performance Metrics" />

            {/* Cross-platform */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <StatCard label="Total Followers" value={(metrics.totalFollowers ?? 0).toLocaleString()} />
              <StatCard label="Weighted Eng." value={metrics.weightedEngagementRate != null ? `${(metrics.weightedEngagementRate * 100).toFixed(2)}%` : "—"} />
              <StatCard label="Total Media" value={(metrics.totalMediaCount ?? 0).toLocaleString()} />
              <StatCard label="Platforms" value={(metrics.connectedPlatforms ?? []).join(", ") || "—"} />
            </div>

            {/* Meta */}
            {(metrics.metaFollowers != null || metrics.metaEngagementRate != null) && (
              <div className="mb-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-1.5">
                  <Share2 className="h-3.5 w-3.5" /> Meta / Instagram
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {metrics.metaFollowers != null && <StatCard label="Followers" value={metrics.metaFollowers.toLocaleString()} />}
                  {metrics.metaMediaCount != null && <StatCard label="Posts" value={metrics.metaMediaCount.toLocaleString()} />}
                  {metrics.metaAvgLikes != null && <StatCard label="Avg Likes" value={metrics.metaAvgLikes.toFixed(0)} />}
                  {metrics.metaAvgComments != null && <StatCard label="Avg Comments" value={metrics.metaAvgComments.toFixed(0)} />}
                  {metrics.metaEngagementRate != null && <StatCard label="Eng. Rate" value={`${(metrics.metaEngagementRate * 100).toFixed(2)}%`} />}
                </div>
              </div>
            )}

            {/* YouTube */}
            {(metrics.ytSubscribers != null || metrics.ytVideoCount != null) && (
              <div className="mb-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-1.5">
                  <Video className="h-3.5 w-3.5" /> YouTube
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-3">
                  {metrics.ytSubscribers != null && <StatCard label="Subscribers" value={metrics.ytSubscribers.toLocaleString()} />}
                  {metrics.ytVideoCount != null && <StatCard label="Videos" value={metrics.ytVideoCount.toLocaleString()} />}
                  {metrics.ytTotalViews && <StatCard label="Total Views" value={Number(metrics.ytTotalViews).toLocaleString()} />}
                  {metrics.ytAvgViews != null && <StatCard label="Avg Views" value={metrics.ytAvgViews.toLocaleString()} />}
                  {metrics.ytAvgLikes != null && <StatCard label="Avg Likes" value={metrics.ytAvgLikes.toLocaleString()} />}
                  {metrics.ytAvgComments != null && <StatCard label="Avg Comments" value={metrics.ytAvgComments.toLocaleString()} />}
                  {metrics.ytEngagementRateByViews != null && <StatCard label="Eng. (Views)" value={`${(metrics.ytEngagementRateByViews * 100).toFixed(2)}%`} />}
                  {metrics.ytEngagementRateBySubscribers != null && <StatCard label="Eng. (Subs)" value={`${(metrics.ytEngagementRateBySubscribers * 100).toFixed(2)}%`} />}
                </div>

                {/* Analytics 28-day */}
                {(metrics.ytImpressions != null || metrics.ytImpressionCtr != null || metrics.ytEstMinutesWatched != null) && (
                  <>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">28-Day Analytics</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {metrics.ytImpressions != null && <StatCard label="Impressions" value={metrics.ytImpressions.toLocaleString()} />}
                      {metrics.ytImpressionCtr != null && <StatCard label="CTR" value={`${metrics.ytImpressionCtr.toFixed(2)}%`} />}
                      {metrics.ytEstMinutesWatched != null && <StatCard label="Watch Time (min)" value={metrics.ytEstMinutesWatched.toLocaleString()} />}
                      {metrics.ytAvgViewDuration != null && <StatCard label="Avg View Dur." value={`${Math.floor(metrics.ytAvgViewDuration / 60)}m ${Math.round(metrics.ytAvgViewDuration % 60)}s`} />}
                      {metrics.ytAvgViewPercentage != null && <StatCard label="Avg View %" value={`${metrics.ytAvgViewPercentage.toFixed(1)}%`} />}
                      {metrics.ytSubscribersGained != null && <StatCard label="Subs Gained" value={`+${metrics.ytSubscribersGained}`} />}
                      {metrics.ytSubscribersLost != null && <StatCard label="Subs Lost" value={`-${metrics.ytSubscribersLost}`} />}
                    </div>
                  </>
                )}
              </div>
            )}

            {metrics.lastComputedAt && (
              <p className="text-[10px] text-muted-foreground">Last computed: {new Date(metrics.lastComputedAt).toLocaleString()}</p>
            )}
          </div>
        )}

        {/* Social accounts */}
        {socials.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <SectionHeader icon={Wifi} label="Connected Social Accounts" />
            <div className="space-y-4">
              {socials.map((acc) => (
                <div key={acc.id} className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">{acc.platform}</span>
                      <StatusBadge status={acc.status} />
                      {acc.platform === "META" && acc.metaDetail?.instagramHandle && (
                        <span className="text-sm font-semibold text-foreground">@{acc.metaDetail.instagramHandle}</span>
                      )}
                      {acc.platform === "YOUTUBE" && acc.youtubeDetail?.channelTitle && (
                        <span className="text-sm font-semibold text-foreground">{acc.youtubeDetail.channelTitle}</span>
                      )}
                    </div>
                    {acc.lastSyncAt && (
                      <span className="text-xs text-muted-foreground">Synced {new Date(acc.lastSyncAt).toLocaleDateString()}</span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                    {acc.followersCount !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Followers</p>
                        <p className="text-sm font-bold text-foreground">{acc.followersCount.toLocaleString()}</p>
                      </div>
                    )}
                    {acc.mediaCount !== undefined && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Media Count</p>
                        <p className="text-sm font-bold text-foreground">{acc.mediaCount.toLocaleString()}</p>
                      </div>
                    )}
                    {acc.connectedAt && (
                      <div>
                        <p className="text-[10px] text-muted-foreground">Connected</p>
                        <p className="text-sm text-foreground">{new Date(acc.connectedAt).toLocaleDateString()}</p>
                      </div>
                    )}
                    {acc.platform === "META" && acc.metaDetail && (
                      <>
                        {acc.metaDetail.accountType && (
                          <div>
                            <p className="text-[10px] text-muted-foreground">Account Type</p>
                            <p className="text-sm font-bold text-foreground">{acc.metaDetail.accountType}</p>
                          </div>
                        )}
                      </>
                    )}
                    {acc.platform === "YOUTUBE" && acc.youtubeDetail && (
                      <>
                        {acc.youtubeDetail.subscriberCount !== undefined && (
                          <div>
                            <p className="text-[10px] text-muted-foreground">Subscribers</p>
                            <p className="text-sm font-bold text-foreground">{acc.youtubeDetail.subscriberCount.toLocaleString()}</p>
                          </div>
                        )}
                        {acc.youtubeDetail.videoCount !== undefined && (
                          <div>
                            <p className="text-[10px] text-muted-foreground">Videos</p>
                            <p className="text-sm font-bold text-foreground">{acc.youtubeDetail.videoCount.toLocaleString()}</p>
                          </div>
                        )}
                        {acc.youtubeDetail.channelCustomUrl && (
                          <div>
                            <p className="text-[10px] text-muted-foreground">Channel URL</p>
                            <p className="text-sm text-foreground">{acc.youtubeDetail.channelCustomUrl}</p>
                          </div>
                        )}
                        {acc.youtubeDetail.channelCountry && (
                          <div>
                            <p className="text-[10px] text-muted-foreground">Country</p>
                            <p className="text-sm text-foreground">{acc.youtubeDetail.channelCountry}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Meta: business/creator flags */}
                  {acc.platform === "META" && acc.metaDetail && (
                    <div className="flex flex-wrap gap-2">
                      {acc.metaDetail.isBusinessAccount && (
                        <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">Business</span>
                      )}
                      {acc.metaDetail.isCreatorAccount && (
                        <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">Creator</span>
                      )}
                      {acc.metaDetail.canReadInsights && (
                        <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">Insights Access</span>
                      )}
                      {acc.metaDetail.pageName && (
                        <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">Page: {acc.metaDetail.pageName}</span>
                      )}
                    </div>
                  )}

                  {/* YouTube topic categories */}
                  {acc.platform === "YOUTUBE" && acc.youtubeDetail?.topicCategories && acc.youtubeDetail.topicCategories.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {acc.youtubeDetail.topicCategories.map((tc) => (
                        <span key={tc} className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground truncate max-w-[200px]">
                          {tc.split("/").pop()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content rates */}
        {rates.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <SectionHeader icon={DollarSign} label="Content Rates" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {rates.map((rate) => (
                <div key={rate.id} className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center gap-2 mb-2">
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
                  <p className="text-2xl font-black text-foreground">₹{rate.basePriceInr.toLocaleString()}</p>
                  {rate.serviceDescription && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{rate.serviceDescription}</p>
                  )}
                  {rate.deliverablesSummary && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">📦 {rate.deliverablesSummary}</p>
                  )}
                  {rate.customQuoteAllowed && (
                    <span className="text-[9px] font-semibold text-green-700 dark:text-green-300 bg-green-500/10 px-1.5 py-0.5 rounded inline-block mt-1">
                      ✓ Custom quotes available
                    </span>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {rate.deliveryDays != null && (
                      <span className="text-[10px] text-muted-foreground">{rate.deliveryDays}d delivery</span>
                    )}
                    {rate.revisionsIncluded != null && (
                      <span className="text-[10px] text-muted-foreground">{rate.revisionsIncluded} revisions</span>
                    )}
                    {rate.samples && rate.samples.length > 0 && (
                      <span className="text-[10px] text-muted-foreground">{rate.samples.length} samples</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Portfolio */}
        {portfolio.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <SectionHeader icon={ImageIcon} label={`Portfolio (${portfolio.length})`} />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {portfolio.map((item) => (
                <a key={item.id} href={item.url} target="_blank" rel="noreferrer"
                  className="group relative rounded-xl border border-border bg-muted/30 overflow-hidden hover:border-primary/40 transition-colors">
                  {item.thumbnailUrl ? (
                    <img src={item.thumbnailUrl} alt={item.title || ""} className="w-full aspect-video object-cover" />
                  ) : (
                    <div className="w-full aspect-video bg-muted flex items-center justify-center">
                      <LinkIcon className="h-5 w-5 text-muted-foreground/50" />
                    </div>
                  )}
                  <div className="p-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-black uppercase text-muted-foreground">{item.platform}</span>
                      {item.isPinned && <Star className="h-3 w-3 text-amber-500 fill-amber-500" />}
                    </div>
                    {item.title && <p className="text-xs font-semibold text-foreground line-clamp-1">{item.title}</p>}
                    {item.publishedAt && <p className="text-[10px] text-muted-foreground mt-0.5">{new Date(item.publishedAt).toLocaleDateString()}</p>}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Recent deals */}
        {recentDeals.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <SectionHeader icon={CreditCard} label="Recent Deals" />
            <div className="space-y-2">
              {recentDeals.map((deal) => (
                <Link key={deal.id} href={`/deals/${deal.id}`}
                  className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3 hover:bg-muted/60 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-muted-foreground font-mono">#{deal.id.slice(-8)}</span>
                    <div>
                      {deal.brand?.name && <p className="text-sm font-semibold text-foreground">{deal.brand.name}</p>}
                      {deal.campaign?.title && <p className="text-xs text-muted-foreground">{deal.campaign.title}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {deal.agreedAmount != null && (
                      <span className="text-sm font-black text-foreground">₹{deal.agreedAmount.toLocaleString()}</span>
                    )}
                    <StatusBadge status={deal.status} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Status management */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5">Status Management</h3>
          <div className="flex flex-wrap gap-3">
            {influencer.status !== "ACTIVE" && (
              <form action={async () => { "use server"; await updateUserStatusAction(influencer.id, "ACTIVE"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20">
                  <CheckCircle2 className="h-4 w-4" /> Activate
                </button>
              </form>
            )}
            {influencer.status !== "SUSPENDED" && (
              <form action={async () => { "use server"; await updateUserStatusAction(influencer.id, "SUSPENDED"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-2.5 text-sm font-bold text-amber-700 transition-colors hover:bg-amber-100 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20">
                  <AlertTriangle className="h-4 w-4" /> Suspend
                </button>
              </form>
            )}
            {influencer.status !== "DELETED" && (
              <form action={async () => { "use server"; await updateUserStatusAction(influencer.id, "DELETED"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-700 transition-colors hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
                  <XCircle className="h-4 w-4" /> Delete
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
