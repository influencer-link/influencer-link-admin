import AdminShell from "@/components/layout/AdminShell";
import { getCampaignAction, updateCampaignStatusAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import {
  ChevronLeft, Megaphone, Calendar, IndianRupee,
  Play, Pause, StopCircle, FileText, Target,
} from "lucide-react";
import { notFound } from "next/navigation";

interface Deliverable {
  id: string;
  platform?: string;
  contentType?: string;
  quantity?: number;
  description?: string;
}

interface CampaignDetail {
  id: string;
  title: string;
  description?: string;
  status: string;
  budgetMin?: number;
  budgetMax?: number;
  currency?: string;
  goals?: string[];
  targetAudience?: {
    ageMin?: number;
    ageMax?: number;
    genders?: string[];
    locations?: string[];
    categories?: string[];
  };
  deliverables?: Deliverable[];
  createdAt: string;
  brand?: { id?: string; name?: string };
}

export default async function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getCampaignAction(id);
  if (!result.success || !result.data) notFound();

  const campaign =
    (result.data as { campaign?: CampaignDetail } | undefined)?.campaign ??
    (result.data as CampaignDetail);

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/campaigns" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Campaign Detail</h1>
            <p className="text-xs text-muted-foreground font-mono">{campaign.id}</p>
          </div>
        </div>

        {/* Campaign info */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-start gap-5">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Megaphone className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h2 className="text-xl font-black text-foreground">{campaign.title}</h2>
                  {campaign.brand?.name && (
                    <Link href={`/brands/${campaign.brand.id}`} className="text-sm text-primary hover:underline mt-1 block">
                      {campaign.brand.name}
                    </Link>
                  )}
                </div>
                <StatusBadge status={campaign.status} />
              </div>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {campaign.budgetMin != null && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <IndianRupee className="h-4 w-4 shrink-0" />
                    Budget: ₹{campaign.budgetMin.toLocaleString()} – ₹{campaign.budgetMax?.toLocaleString()}
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0" />
                  Created {new Date(campaign.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          {campaign.description && (
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Description</p>
              <p className="text-sm text-foreground/80">{campaign.description}</p>
            </div>
          )}

          {campaign.goals && campaign.goals.length > 0 && (
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                <Target className="h-3.5 w-3.5" /> Goals
              </p>
              <div className="flex flex-wrap gap-2">
                {campaign.goals.map((goal) => (
                  <span key={goal} className="rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-foreground/80">
                    {goal}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Targeting */}
        {campaign.targetAudience && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5 flex items-center gap-2">
              <Target className="h-4 w-4" /> Target Audience
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {(campaign.targetAudience.ageMin != null || campaign.targetAudience.ageMax != null) && (
                <div>
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Age Range</p>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {campaign.targetAudience.ageMin ?? "Any"} – {campaign.targetAudience.ageMax ?? "Any"}
                  </p>
                </div>
              )}
              {campaign.targetAudience.genders && campaign.targetAudience.genders.length > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Genders</p>
                  <p className="mt-1 text-sm font-bold text-foreground">{campaign.targetAudience.genders.join(", ")}</p>
                </div>
              )}
              {campaign.targetAudience.locations && campaign.targetAudience.locations.length > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Locations</p>
                  <p className="mt-1 text-sm font-bold text-foreground">{campaign.targetAudience.locations.join(", ")}</p>
                </div>
              )}
              {campaign.targetAudience.categories && campaign.targetAudience.categories.length > 0 && (
                <div className="col-span-full">
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-2">Categories</p>
                  <div className="flex flex-wrap gap-2">
                    {campaign.targetAudience.categories.map((c) => (
                      <span key={c} className="rounded-lg border border-border bg-muted px-3 py-1 text-xs font-semibold text-foreground/80">{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Deliverables */}
        {campaign.deliverables && campaign.deliverables.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5 flex items-center gap-2">
              <FileText className="h-4 w-4" /> Deliverables
            </h3>
            <div className="space-y-2">
              {campaign.deliverables.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {d.contentType || "Content"} {d.platform ? `on ${d.platform}` : ""}
                    </p>
                    {d.description && <p className="text-xs text-muted-foreground mt-0.5">{d.description}</p>}
                  </div>
                  {d.quantity != null && (
                    <span className="text-sm font-black text-foreground">×{d.quantity}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status Management */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5">Status Management</h3>
          <div className="flex flex-wrap gap-3">
            {campaign.status !== "PUBLISHED" && (
              <form action={async () => { "use server"; await updateCampaignStatusAction(campaign.id, "PUBLISHED"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20">
                  <Play className="h-4 w-4" /> Publish Campaign
                </button>
              </form>
            )}
            {campaign.status !== "PAUSED" && campaign.status !== "CLOSED" && (
              <form action={async () => { "use server"; await updateCampaignStatusAction(campaign.id, "PAUSED"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-2.5 text-sm font-bold text-amber-700 transition-colors hover:bg-amber-100 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20">
                  <Pause className="h-4 w-4" /> Pause Campaign
                </button>
              </form>
            )}
            {campaign.status !== "CLOSED" && (
              <form action={async () => { "use server"; await updateCampaignStatusAction(campaign.id, "CLOSED"); }}>
                <button type="submit" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-700 transition-colors hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
                  <StopCircle className="h-4 w-4" /> Close Campaign
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
