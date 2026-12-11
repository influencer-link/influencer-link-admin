import AdminShell from "@/components/layout/AdminShell";
import { getDealAction, forceCancelDealAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import {
  ChevronLeft, CreditCard, IndianRupee, Calendar,
  Building2, Users, AlertTriangle, CheckCircle2, Clock,
} from "lucide-react";
import { notFound, redirect } from "next/navigation";

interface Milestone {
  id: string;
  title?: string;
  description?: string;
  amount?: number;
  status?: string;
  dueDate?: string;
}

interface DealDetail {
  id: string;
  status: string;
  agreedAmount?: number;
  currency?: string;
  platformFeePercent?: number;
  createdAt: string;
  updatedAt?: string;
  brand?: { id?: string; name?: string };
  campaign?: { id?: string; title?: string };
  influencerUser?: { id?: string; email?: string; influencerProfile?: { displayName?: string } };
  milestones?: Milestone[];
  notes?: string;
}

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getDealAction(id);
  if (!result.success || !result.data) notFound();

  const deal =
    (result.data as { deal?: DealDetail } | undefined)?.deal ?? (result.data as DealDetail);

  const canCancel =
    deal.status !== "CANCELLED" && deal.status !== "COMPLETED" && deal.status !== "DISPUTED";

  async function handleForceCancelAction(formData: FormData) {
    "use server";
    const reason = formData.get("reason") as string;
    if (!reason || reason.length < 10) return;
    await forceCancelDealAction(id, reason);
    redirect(`/deals/${id}`);
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/deals" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Deal Detail</h1>
            <p className="text-xs text-muted-foreground font-mono">#{deal.id}</p>
          </div>
        </div>

        {/* Deal overview */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-start gap-5">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center">
              <CreditCard className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-black text-foreground font-mono">#{deal.id.slice(-8)}</h2>
                <StatusBadge status={deal.status} />
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {deal.brand && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Building2 className="h-4 w-4 shrink-0" />
                    Brand: <Link href={`/brands/${deal.brand.id}`} className="text-primary hover:underline font-semibold">{deal.brand.name}</Link>
                  </div>
                )}
                {deal.influencerUser && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4 shrink-0" />
                    Influencer: <span className="text-foreground font-semibold">
                      {deal.influencerUser.influencerProfile?.displayName || deal.influencerUser.email}
                    </span>
                  </div>
                )}
                {deal.campaign && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Campaign: <Link href={`/campaigns/${deal.campaign.id}`} className="text-primary hover:underline font-semibold truncate">{deal.campaign.title}</Link>
                  </div>
                )}
                {deal.agreedAmount != null && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <IndianRupee className="h-4 w-4 shrink-0" />
                    Amount: <span className="text-foreground font-black">₹{deal.agreedAmount.toLocaleString()}</span>
                    {deal.platformFeePercent != null && (
                      <span className="text-muted-foreground text-xs">(+{deal.platformFeePercent}% fee)</span>
                    )}
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0" />
                  Created {new Date(deal.createdAt).toLocaleDateString()}
                </div>
                {deal.updatedAt && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 shrink-0" />
                    Updated {new Date(deal.updatedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          </div>

          {deal.notes && (
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Notes</p>
              <p className="text-sm text-foreground/80">{deal.notes}</p>
            </div>
          )}
        </div>

        {/* Milestones */}
        {deal.milestones && deal.milestones.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-5">
              Milestones ({deal.milestones.length})
            </h3>
            <div className="space-y-2">
              {deal.milestones.map((milestone) => (
                <div key={milestone.id} className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{milestone.title || `Milestone ${milestone.id.slice(-4)}`}</p>
                    {milestone.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{milestone.description}</p>
                    )}
                    {milestone.dueDate && (
                      <p className="text-xs text-muted-foreground mt-1">Due: {new Date(milestone.dueDate).toLocaleDateString()}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    {milestone.amount != null && (
                      <span className="text-sm font-black text-foreground">₹{milestone.amount.toLocaleString()}</span>
                    )}
                    {milestone.status && <StatusBadge status={milestone.status} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Force Cancel */}
        {canCancel && (
          <div className="rounded-2xl border border-red-200 bg-red-50/50 p-6 dark:border-red-500/20 dark:bg-red-500/5">
            <h3 className="text-sm font-black uppercase tracking-widest text-red-700 dark:text-red-400 mb-2 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Force Cancel Deal
            </h3>
            <p className="text-xs text-muted-foreground mb-5">
              This will immediately cancel the deal. Provide a detailed reason (min 10 characters). This action cannot be undone.
            </p>
            <form action={handleForceCancelAction} className="space-y-4">
              <textarea
                name="reason"
                required
                minLength={10}
                rows={3}
                placeholder="Provide a detailed reason for force cancellation..."
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-red-400 focus:outline-none resize-none"
              />
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-black text-red-700 transition-colors hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
              >
                <AlertTriangle className="h-4 w-4" /> Force Cancel Deal
              </button>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
