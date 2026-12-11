import AdminShell from "@/components/layout/AdminShell";
import { getAdminNotificationsAction } from "@/actions/admin-actions";
import { Pagination } from "@/components/admin/Pagination";
import NotificationsClient from "./NotificationsClient";

interface AdminNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  href: string | null;
  entityType: string | null;
  entityId: string | null;
  readAt: string | null;
  createdAt: string;
}

const LIMIT = 20;

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const search = await searchParams;
  const page = Math.max(1, Number.parseInt((search.page as string) || "1", 10));
  const result = await getAdminNotificationsAction(page, LIMIT);

  if (!result.success) {
    return (
      <AdminShell>
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
          <h1 className="text-xl font-black uppercase text-foreground">Notifications</h1>
          <p className="mt-2 text-sm text-destructive">
            {result.message || "Could not load notifications."}
          </p>
        </div>
      </AdminShell>
    );
  }

  const data = result.data as
    | {
        notifications?: AdminNotification[];
        total?: number;
        unreadCount?: number;
      }
    | undefined;
  const notifications = data?.notifications ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data?.unreadCount
              ? `${data.unreadCount} unread notification${data.unreadCount === 1 ? "" : "s"}`
              : "You’re all caught up."}
          </p>
        </div>

        <NotificationsClient
          initialNotifications={notifications}
          initialUnreadCount={data?.unreadCount ?? 0}
        />
        <Pagination page={page} totalPages={totalPages} basePath="/notifications" />
      </div>
    </AdminShell>
  );
}
