import AdminShell from "@/components/layout/AdminShell";
import { getBrandsAction } from "@/actions/admin-actions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { SearchFilter } from "@/components/admin/SearchFilter";
import Link from "next/link";
import { Building2, ChevronRight } from "lucide-react";

interface Brand {
  id: string;
  name: string;
  industry?: string;
  website?: string;
  verificationStatus: string;
  createdAt: string;
  avatarUrl?: string;
  members?: unknown[];
}

const LIMIT = 20;

const VERIFICATION_FILTERS = [
  { label: "Pending", value: "PENDING_REVIEW" },
  { label: "Verified", value: "VERIFIED" },
  { label: "Rejected", value: "REJECTED" },
];

export default async function BrandsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt((sp.page as string) || "1", 10));
  const q = (sp.q as string) || undefined;
  const verificationStatus = (sp.verificationStatus as string) || undefined;

  const result = await getBrandsAction(page, LIMIT, q, verificationStatus);
  const brands: Brand[] = (result.data as { brands?: Brand[] } | undefined)?.brands ?? [];
  const total: number = (result.data as { total?: number } | undefined)?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const extraParams: Record<string, string> = {};
  if (q) extraParams.q = q;
  if (verificationStatus) extraParams.verificationStatus = verificationStatus;

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">Brand Directory</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total > 0 ? `${total.toLocaleString()} brands registered` : "Overview of registered brands"}
          </p>
        </div>

        <SearchFilter
          searchPlaceholder="Search by brand name…"
          filters={[{ key: "verificationStatus", label: "Verification", options: VERIFICATION_FILTERS }]}
        />

        {brands.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border bg-card">
            <Building2 className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {q || verificationStatus ? "No brands match your filters." : "No brands found."}
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Brand</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden md:table-cell">Industry</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground">Verification</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Members</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground hidden lg:table-cell">Joined</th>
                    <th className="px-6 py-3.5 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {brands.map((brand) => (
                    <tr key={brand.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden">
                            {brand.avatarUrl ? (
                              <img src={brand.avatarUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-xs font-black text-primary uppercase">
                                {brand.name.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{brand.name}</p>
                            {brand.website && (
                              <p className="text-xs text-muted-foreground truncate max-w-[160px]">{brand.website}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="text-sm text-muted-foreground">{brand.industry || "—"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={brand.verificationStatus} />
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-sm text-muted-foreground">{brand.members?.length ?? 0}</span>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-sm text-muted-foreground">
                          {new Date(brand.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/brands/${brand.id}`} className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination page={page} totalPages={totalPages} basePath="/brands" extraParams={extraParams} />
          </>
        )}
      </div>
    </AdminShell>
  );
}
