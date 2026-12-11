import AdminShell from "@/components/layout/AdminShell";
import { getPendingVerificationsAction, updateBrandVerificationAction } from "@/actions/admin-actions";
import {
  ShieldCheck, ExternalLink, FileText, CheckCircle2, XCircle,
  Building2, Clock, AlertTriangle, Globe,
} from "lucide-react";

interface VerificationDoc { url: string; type?: string }

interface PendingBrand {
  id: string;
  name: string;
  industry?: string;
  registrationNumber?: string;
  website?: string;
  description?: string;
  createdAt: string;
  verificationDocs?: VerificationDoc[];
}

export default async function VerificationsPage() {
  const brands = (await getPendingVerificationsAction()) as PendingBrand[];

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">Verifications</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {brands.length > 0
                ? `${brands.length} pending review${brands.length > 1 ? "s" : ""}`
                : "All brand verifications are up to date"}
            </p>
          </div>
          {brands.length > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 dark:border-amber-500/20 dark:bg-amber-500/10">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-black text-amber-700 uppercase tracking-widest dark:text-amber-400">
                {brands.length} Pending
              </span>
            </div>
          )}
        </div>

        {brands.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border bg-card">
            <CheckCircle2 className="h-10 w-10 text-emerald-500/60 mb-3" />
            <p className="text-sm font-bold text-foreground/70 uppercase tracking-widest">All caught up!</p>
            <p className="text-sm text-muted-foreground mt-1">No pending verification requests.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {brands.map((brand) => (
              <div key={brand.id} className="relative overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:bg-muted/20">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400/60 dark:bg-amber-500/40 rounded-l-2xl" />
                <div className="p-6 pl-8">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    {/* Brand info */}
                    <div className="flex items-start gap-5 flex-1 min-w-0">
                      <div className="h-12 w-12 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="text-lg font-black text-foreground">{brand.name}</h3>
                          <span className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                            Pending Review
                          </span>
                        </div>
                        {brand.industry && (
                          <p className="mt-1 text-sm text-muted-foreground">{brand.industry}</p>
                        )}
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {brand.registrationNumber && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <FileText className="h-4 w-4 shrink-0" />
                              Reg: <span className="text-foreground font-semibold">{brand.registrationNumber}</span>
                            </div>
                          )}
                          {brand.website && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Globe className="h-4 w-4 shrink-0" />
                              <a href={brand.website} target="_blank" rel="noreferrer" className="text-primary hover:underline truncate">{brand.website}</a>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4 shrink-0" />
                            Submitted: <span className="text-foreground/80">{new Date(brand.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        {brand.description && (
                          <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{brand.description}</p>
                        )}
                        {/* Documents */}
                        <div className="mt-4">
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Supporting Documents</p>
                          {brand.verificationDocs && brand.verificationDocs.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {brand.verificationDocs.map((doc, i) => (
                                <a key={i} href={doc.url} target="_blank" rel="noreferrer"
                                  className="flex items-center gap-2 rounded-xl border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground/80 hover:bg-muted/80 transition-colors">
                                  <ExternalLink className="h-3.5 w-3.5" />
                                  {doc.type || `Document ${i + 1}`}
                                </a>
                              ))}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 w-fit dark:border-amber-500/20 dark:bg-amber-500/5">
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-500" />
                              <span className="text-xs font-bold text-amber-700 dark:text-amber-500">No documents attached</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-row lg:flex-col items-center gap-3 shrink-0">
                      <form action={async () => { "use server"; await updateBrandVerificationAction(brand.id, "VERIFIED"); }}>
                        <button type="submit" className="flex items-center gap-2 rounded-xl gradient-brand px-5 py-2.5 text-sm font-black text-white shadow-md shadow-primary/20 hover:opacity-90 transition-opacity">
                          <CheckCircle2 className="h-4 w-4" /> Approve
                        </button>
                      </form>
                      <form action={async () => { "use server"; await updateBrandVerificationAction(brand.id, "REJECTED"); }}>
                        <button type="submit" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-black text-red-700 transition-colors hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
                          <XCircle className="h-4 w-4" /> Reject
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
