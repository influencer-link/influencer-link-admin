import AdminShell from "@/components/layout/AdminShell";
import { getBrandAction, updateBrandMemberStatusAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import {
  ChevronLeft, Building2, Globe, FileText, Calendar,
  CheckCircle2, AlertTriangle, Users, Megaphone, CreditCard,
  IndianRupee, Target, Package, BarChart3,
} from "lucide-react";
import { notFound } from "next/navigation";

interface BrandMember {
  id: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

interface CampaignTargeting {
  platforms?: string[];
  categories?: string[];
  countries?: string[];
  minFollowers?: number;
  maxFollowers?: number;
  minEngagementRate?: number;
}

interface CampaignDeliverable {
  id: string;
  platform?: string;
  contentType?: string;
  quantity?: number;
}

interface Campaign {
  id: string;
  title: string;
  status: string;
  budgetMin?: number;
  budgetMax?: number;
  currency?: string;
  goals?: string[];
  createdAt: string;
  targeting?: CampaignTargeting;
  deliverables?: CampaignDeliverable[];
  _count?: { deals?: number; invites?: number };
}

interface DealInfluencer {
  id?: string;
  email?: string;
  influencerProfile?: { displayName?: string; username?: string; avatarUrl?: string };
}

interface Deal {
  id: string;
  status: string;
  agreedAmount?: number;
  currency?: string;
  createdAt: string;
  influencerUser?: DealInfluencer;
  campaign?: { id?: string; title?: string };
}

interface Dispute {
  id: string;
  status: string;
  reason: string;
  openedAt: string;
  dealId?: string;
  raisedByRole?: string;
}

interface BrandCount {
  deals?: number;
  campaigns?: number;
  disputes?: number;
  members?: number;
  shortlists?: number;
}

interface BrandDetail {
  id: string;
  name: string;
  industry?: string;
  website?: string;
  description?: string;
  registrationNumber?: string;
  verificationStatus: string;
  createdAt: string;
  updatedAt?: string;
  avatarUrl?: string;
  bio?: string;
  members?: BrandMember[];
  campaigns?: Campaign[];
  deals?: Deal[];
  disputes?: Dispute[];
  _count?: BrandCount;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-center">
      <p className="text-lg font-black text-foreground">{value}</p>
      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

export default async function BrandDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getBrandAction(id);
  if (!result.success || !result.data) notFound();

  const brand =
    (result.data as { brand?: BrandDetail } | undefined)?.brand ?? (result.data as BrandDetail);

  const counts = brand._count;

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/brands" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Brand Detail</h1>
            <p className="text-xs text-muted-foreground font-mono">{brand.id}</p>
          </div>
        </div>

        {/* Brand identity */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-start gap-5">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center overflow-hidden">
              {brand.avatarUrl ? (
                <img src={brand.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <Building2 className="h-8 w-8 text-primary" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-black text-foreground">{brand.name}</h2>
                <StatusBadge status={brand.verificationStatus} />
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {brand.industry && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Building2 className="h-4 w-4 shrink-0" /> {brand.industry}
                  </div>
                )}
                {brand.website && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Globe className="h-4 w-4 shrink-0" />
                    <a href={brand.website} target="_blank" rel="noreferrer" className="text-primary hover:underline truncate">{brand.website}</a>
                  </div>
                )}
                {brand.registrationNumber && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4 shrink-0" />
                    Reg: <span className="text-foreground font-semibold">{brand.registrationNumber}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0" />
                  Joined {new Date(brand.createdAt).toLocaleDateString()}
                </div>
                {brand.updatedAt && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4 shrink-0" />
                    Updated {new Date(brand.updatedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          </div>

          {(brand.description || brand.bio) && (
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">About</p>
              <p className="text-sm text-foreground/80">{brand.description || brand.bio}</p>
            </div>
          )}
        </div>

        {/* Activity counts */}
        {counts && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <Stat label="Total Deals" value={counts.deals ?? 0} />
            <Stat label="Campaigns" value={counts.campaigns ?? 0} />
            <Stat label="Disputes" value={counts.disputes ?? 0} />
            <Stat label="Members" value={counts.members ?? 0} />
            <Stat label="Shortlists" value={counts.shortlists ?? 0} />
          </div>
        )}

        {/* Members */}
        {brand.members && brand.members.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5 flex items-center gap-2">
              <Users className="h-4 w-4" /> Members ({brand.members.length})
            </h3>
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Email</th>
                    <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Role</th>
                    <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden sm:table-cell">Joined</th>
                    <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {brand.members.map((member) => (
                    <tr key={member.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <span className="text-sm font-semibold text-foreground">{member.email}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                          {member.role}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={member.status} />
                      </td>
                      <td className="px-5 py-4 hidden sm:table-cell">
                        <span className="text-xs text-muted-foreground">{new Date(member.createdAt).toLocaleDateString()}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          {member.status !== "ACTIVE" && (
                            <form action={async () => { "use server"; await updateBrandMemberStatusAction(brand.id, member.id, "ACTIVE"); }}>
                              <button type="submit" className="flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20">
                                <CheckCircle2 className="h-3 w-3" /> Activate
                              </button>
                            </form>
                          )}
                          {member.status !== "SUSPENDED" && (
                            <form action={async () => { "use server"; await updateBrandMemberStatusAction(brand.id, member.id, "SUSPENDED"); }}>
                              <button type="submit" className="flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700 hover:bg-amber-100 transition-colors dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20">
                                <AlertTriangle className="h-3 w-3" /> Suspend
                              </button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Deals */}
        {brand.deals && brand.deals.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5 flex items-center gap-2">
              <CreditCard className="h-4 w-4" /> Recent Deals ({brand.deals.length})
            </h3>
            <div className="space-y-2">
              {brand.deals.map((deal) => {
                const influencerName = deal.influencerUser?.influencerProfile?.displayName
                  || deal.influencerUser?.email
                  || "Unknown Influencer";
                return (
                  <Link
                    key={deal.id}
                    href={`/deals/${deal.id}`}
                    className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3.5 transition-all hover:bg-muted/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">{influencerName}</p>
                      {deal.campaign?.title && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{deal.campaign.title}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-0.5">{new Date(deal.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-3">
                      {deal.agreedAmount != null && (
                        <span className="flex items-center gap-0.5 text-sm font-black text-foreground">
                          <IndianRupee className="h-3.5 w-3.5" />{deal.agreedAmount.toLocaleString()}
                        </span>
                      )}
                      <StatusBadge status={deal.status} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Disputes */}
        {brand.disputes && brand.disputes.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Disputes ({brand.disputes.length})
            </h3>
            <div className="space-y-2">
              {brand.disputes.map((dispute) => (
                <Link
                  key={dispute.id}
                  href={`/disputes/${dispute.id}`}
                  className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3.5 transition-all hover:bg-muted/60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{dispute.reason}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <p className="text-xs text-muted-foreground">{new Date(dispute.openedAt).toLocaleDateString()}</p>
                      {dispute.raisedByRole && (
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                          by {dispute.raisedByRole}
                        </span>
                      )}
                      {dispute.dealId && (
                        <span className="text-xs text-muted-foreground font-mono">Deal #{dispute.dealId.slice(-6)}</span>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={dispute.status} />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Campaigns */}
        {brand.campaigns && brand.campaigns.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5 flex items-center gap-2">
              <Megaphone className="h-4 w-4" /> Campaigns ({brand.campaigns.length})
            </h3>
            <div className="space-y-3">
              {brand.campaigns.map((campaign) => (
                <div key={campaign.id} className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <Link href={`/campaigns/${campaign.id}`} className="text-sm font-bold text-foreground hover:text-primary transition-colors">
                        {campaign.title}
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5">{new Date(campaign.createdAt).toLocaleDateString()}</p>
                    </div>
                    <StatusBadge status={campaign.status} />
                  </div>

                  {/* Budget */}
                  {campaign.budgetMin != null && (
                    <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                      <IndianRupee className="h-3 w-3" />
                      Budget: ₹{campaign.budgetMin.toLocaleString()} – ₹{campaign.budgetMax?.toLocaleString()}
                    </div>
                  )}

                  {/* Deal & invite counts */}
                  {campaign._count && (
                    <div className="flex items-center gap-4 mt-2">
                      {campaign._count.deals != null && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <CreditCard className="h-3 w-3" /> {campaign._count.deals} deal{campaign._count.deals !== 1 ? "s" : ""}
                        </span>
                      )}
                      {campaign._count.invites != null && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Users className="h-3 w-3" /> {campaign._count.invites} invite{campaign._count.invites !== 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Goals */}
                  {campaign.goals && campaign.goals.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {campaign.goals.map((goal) => (
                        <span key={goal} className="rounded-md border border-border bg-background px-2 py-0.5 text-[10px] font-semibold text-foreground/70">{goal}</span>
                      ))}
                    </div>
                  )}

                  {/* Targeting */}
                  {campaign.targeting && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
                        <Target className="h-3 w-3" /> Targeting
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {campaign.targeting.platforms && campaign.targeting.platforms.length > 0 && (
                          <div>
                            <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-black">Platforms</p>
                            <p className="text-xs text-foreground mt-0.5">{campaign.targeting.platforms.join(", ")}</p>
                          </div>
                        )}
                        {campaign.targeting.categories && campaign.targeting.categories.length > 0 && (
                          <div>
                            <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-black">Categories</p>
                            <p className="text-xs text-foreground mt-0.5">{campaign.targeting.categories.join(", ")}</p>
                          </div>
                        )}
                        {campaign.targeting.countries && campaign.targeting.countries.length > 0 && (
                          <div>
                            <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-black">Countries</p>
                            <p className="text-xs text-foreground mt-0.5">{campaign.targeting.countries.join(", ")}</p>
                          </div>
                        )}
                        {(campaign.targeting.minFollowers != null || campaign.targeting.maxFollowers != null) && (
                          <div>
                            <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-black">Followers</p>
                            <p className="text-xs text-foreground mt-0.5">
                              {campaign.targeting.minFollowers?.toLocaleString() ?? "Any"} – {campaign.targeting.maxFollowers?.toLocaleString() ?? "Any"}
                            </p>
                          </div>
                        )}
                        {campaign.targeting.minEngagementRate != null && (
                          <div>
                            <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-black">Min Engagement</p>
                            <p className="text-xs text-foreground mt-0.5">{campaign.targeting.minEngagementRate}%</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Deliverables */}
                  {campaign.deliverables && campaign.deliverables.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
                        <Package className="h-3 w-3" /> Deliverables
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {campaign.deliverables.map((d) => (
                          <span key={d.id} className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground/80">
                            {d.contentType || "Content"}{d.platform ? ` · ${d.platform}` : ""}{d.quantity ? ` ×${d.quantity}` : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats summary (if no campaigns/deals shown yet but counts exist) */}
        {(!brand.campaigns || brand.campaigns.length === 0) && (!brand.deals || brand.deals.length === 0) && counts && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="h-4 w-4" /> Activity Summary
            </h3>
            <p className="text-sm text-muted-foreground">
              This brand has {counts.campaigns ?? 0} campaign{counts.campaigns !== 1 ? "s" : ""} and {counts.deals ?? 0} deal{counts.deals !== 1 ? "s" : ""} on the platform.
            </p>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
