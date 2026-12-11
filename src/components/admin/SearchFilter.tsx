"use client";

import { Suspense, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterOption { label: string; value: string; }
export interface FilterConfig { key: string; label: string; options: FilterOption[]; }

interface Props {
  searchKey?: string;
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  showSearch?: boolean;
}

function Inner({ searchKey = "q", searchPlaceholder = "Search...", filters = [], showSearch = true }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, start] = useTransition();

  function push(key: string, value: string) {
    const p = new URLSearchParams(searchParams.toString());
    if (value) p.set(key, value); else p.delete(key);
    p.delete("page");
    start(() => router.push(`${pathname}?${p.toString()}`));
  }

  const currentQ = searchParams.get(searchKey) ?? "";
  const hasFilters = currentQ || filters.some(f => searchParams.get(f.key));

  function clearAll() {
    const p = new URLSearchParams(searchParams.toString());
    p.delete(searchKey);
    filters.forEach(f => p.delete(f.key));
    p.delete("page");
    start(() => router.push(`${pathname}?${p.toString()}`));
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search input */}
      {showSearch && (
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            defaultValue={currentQ}
            placeholder={searchPlaceholder}
            onChange={e => push(searchKey, e.target.value)}
            className={cn(
              "h-9 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm text-foreground",
              "placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30",
              pending && "opacity-70"
            )}
          />
        </div>
      )}

      {/* Dropdowns */}
      {filters.map(f => (
        <select
          key={f.key}
          value={searchParams.get(f.key) ?? ""}
          onChange={e => push(f.key, e.target.value)}
          className="h-9 rounded-xl border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">All {f.label}</option>
          {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ))}

      {/* Clear */}
      {hasFilters && (
        <button
          onClick={clearAll}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <X className="h-3.5 w-3.5" /> Clear
        </button>
      )}
    </div>
  );
}

export function SearchFilter(props: Props) {
  return (
    <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded-xl bg-muted" />}>
      <Inner {...props} />
    </Suspense>
  );
}
