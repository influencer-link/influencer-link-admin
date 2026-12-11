"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  Loader2,
} from "lucide-react";
import {
  markAdminNotificationReadAction,
  markAllAdminNotificationsReadAction,
} from "@/actions/admin-actions";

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

interface Props {
  initialNotifications: AdminNotification[];
  initialUnreadCount: number;
}

function safeInternalHref(href: string | null) {
  return href && href.startsWith("/") && !href.startsWith("//") ? href : null;
}

export default function NotificationsClient({
  initialNotifications,
  initialUnreadCount,
}: Props) {
  const router = useRouter();
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [busyNotificationId, setBusyNotificationId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function markAsRead(notificationId: string) {
    const notification = notifications.find((item) => item.id === notificationId);
    if (!notification || notification.readAt) return true;

    setBusyNotificationId(notificationId);
    setError(null);
    try {
      const result = await markAdminNotificationReadAction(notificationId);
      if (!result.success) {
        setError(result.message || "Could not mark notification as read.");
        return false;
      }

      const readAt =
        result.data?.notification?.readAt ?? new Date().toISOString();
      setNotifications((current) =>
        current.map((item) =>
          item.id === notificationId ? { ...item, readAt } : item,
        ),
      );
      setUnreadCount((current) => Math.max(0, current - 1));
      return true;
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not mark notification as read.",
      );
      return false;
    } finally {
      setBusyNotificationId(null);
    }
  }

  async function openNotification(notification: AdminNotification) {
    const href = safeInternalHref(notification.href);
    if (!notification.readAt && !(await markAsRead(notification.id))) return;
    if (href) router.push(href);
  }

  async function markAllAsRead() {
    setMarkingAll(true);
    setError(null);
    try {
      const result = await markAllAdminNotificationsReadAction();
      if (!result.success) {
        setError(result.message || "Could not mark notifications as read.");
        return;
      }

      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((item) => item.readAt ? item : { ...item, readAt }),
      );
      setUnreadCount(0);
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not mark notifications as read.",
      );
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-semibold text-muted-foreground">
          {unreadCount} unread
        </p>
        <button
          type="button"
          onClick={markAllAsRead}
          disabled={markingAll || unreadCount === 0}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          {markingAll ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCheck className="h-3.5 w-3.5" />
          )}
          Mark all as read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20">
          <Bell className="mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
            No notifications yet
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => {
            const isUnread = !notification.readAt;
            const isBusy = busyNotificationId === notification.id;

            return (
              <article
                key={notification.id}
                className={`rounded-2xl border bg-card p-5 ${
                  isUnread ? "border-primary/30 bg-primary/[0.03]" : "border-border"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 flex-1 gap-3">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${isUnread ? "bg-primary" : "bg-transparent"}`} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-foreground">
                          {notification.title}
                        </h2>
                        <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-muted-foreground">
                          {notification.type.replaceAll("_", " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {notification.message}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 pl-5 sm:pl-0">
                    {isUnread && (
                      <button
                        type="button"
                        onClick={() => markAsRead(notification.id)}
                        disabled={isBusy || markingAll}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        Mark read
                      </button>
                    )}
                    {safeInternalHref(notification.href) && (
                      <button
                        type="button"
                        onClick={() => openNotification(notification)}
                        disabled={isBusy || markingAll}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
