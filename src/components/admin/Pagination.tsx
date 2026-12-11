import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  extraParams?: Record<string, string>;
}

export function Pagination({ page, totalPages, basePath, extraParams = {} }: PaginationProps) {
  if (totalPages <= 1) return null;

  function buildUrl(p: number) {
    const params = new URLSearchParams({ ...extraParams, page: String(p) });
    return `${basePath}?${params.toString()}`;
  }

  const pages: (number | "...")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("...");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  const btnBase = "flex h-8 w-8 items-center justify-center rounded-lg text-sm font-semibold transition-colors";

  return (
    <div className="flex items-center justify-center gap-1 pt-6">
      {page > 1 ? (
        <Link href={buildUrl(page - 1)} className={cn(btnBase, "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground")}>
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className={cn(btnBase, "border border-border/50 text-border cursor-not-allowed")}><ChevronLeft className="h-4 w-4" /></span>
      )}

      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`e-${i}`} className={cn(btnBase, "text-muted-foreground")}>…</span>
        ) : (
          <Link key={p} href={buildUrl(p as number)}
            className={cn(btnBase, p === page
              ? "gradient-brand text-white shadow-sm shadow-primary/20"
              : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >{p}</Link>
        )
      )}

      {page < totalPages ? (
        <Link href={buildUrl(page + 1)} className={cn(btnBase, "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground")}>
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className={cn(btnBase, "border border-border/50 text-border cursor-not-allowed")}><ChevronRight className="h-4 w-4" /></span>
      )}
    </div>
  );
}
