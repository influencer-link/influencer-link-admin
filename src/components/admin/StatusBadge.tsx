import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

function getStatusStyles(status: string): string {
  const s = status.toUpperCase();
  if (["ACTIVE","VERIFIED","COMPLETED","RESOLVED","CLOSED","PUBLISHED"].includes(s))
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400";
  if (["PENDING","PENDING_REVIEW","PAUSED","NEGOTIATING","NOT_STARTED","AWAITING_ACCEPTANCE","UNDER_REVIEW"].includes(s))
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400";
  if (["SUSPENDED","REJECTED","CANCELLED","DISPUTED","DELETED"].includes(s))
    return "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400";
  if (["AGREED","IN_PROGRESS","DRAFT","ACTIVE_MILESTONE"].includes(s))
    return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400";
  return "border-border bg-muted text-muted-foreground";
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        getStatusStyles(status),
        className
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
