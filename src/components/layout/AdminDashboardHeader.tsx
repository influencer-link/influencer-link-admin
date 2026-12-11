"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, Loader2, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/influencehub/ThemeToggle";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { adminLogoutAction } from "@/actions/admin-actions";
import {
  getAdminNotificationsAction,
  markAdminNotificationReadAction,
} from "@/actions/admin-actions";

interface AdminNotification {
  id: string;
  title: string;
  message: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
}

interface AdminNotificationsResponse {
  notifications: AdminNotification[];
  unreadCount: number;
}

export default function AdminDashboardHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const [markingNotificationId, setMarkingNotificationId] = useState<string | null>(null);

  const loadNotifications = useCallback(async (showLoading = false) => {
    if (showLoading) setNotificationsLoading(true);
    setNotificationsError(null);
    try {
      const result = await getAdminNotificationsAction(1, 5);
      if (!result.success) {
        setNotificationsError(result.message || "Could not load notifications.");
        return;
      }

      const data = result.data as AdminNotificationsResponse | undefined;
      if (
        !data ||
        !Array.isArray(data.notifications) ||
        typeof data.unreadCount !== "number"
      ) {
        setNotificationsError("Received an invalid notifications response.");
        return;
      }

      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (error) {
      setNotificationsError(
        error instanceof Error ? error.message : "Could not load notifications.",
      );
      console.error("Failed to fetch admin notifications:", error);
    } finally {
      if (showLoading) setNotificationsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications(true);
    const intervalId = window.setInterval(() => {
      void loadNotifications();
    }, 30_000);

    return () => window.clearInterval(intervalId);
  }, [loadNotifications, pathname]);

  const handleMarkAsRead = async (id: string) => {
    setMarkingNotificationId(id);
    setNotificationsError(null);
    try {
      const result = await markAdminNotificationReadAction(id);
      if (!result.success) {
        setNotificationsError(result.message || "Could not mark as read.");
        return false;
      }
      await loadNotifications();
      return true;
    } catch (error) {
      setNotificationsError(
        error instanceof Error ? error.message : "Could not mark as read.",
      );
      console.error("Failed to mark admin notification as read:", error);
      return false;
    } finally {
      setMarkingNotificationId(null);
    }
  };

  const openNotification = async (notification: AdminNotification) => {
    if (!notification.readAt && !(await handleMarkAsRead(notification.id))) {
      return;
    }
    if (
      notification.href?.startsWith("/") &&
      !notification.href.startsWith("//")
    ) {
      router.push(notification.href);
    }
  };

  const handleLogout = async () => {
    await adminLogoutAction();
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-border bg-background/80 px-8 backdrop-blur-xl">
      <div className="flex flex-1 items-center gap-4">
        <p className="text-sm text-muted-foreground">Admin Panel</p>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 rounded-xl"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-80 overflow-hidden rounded-xl p-0"
          >
            <DropdownMenuLabel className="flex items-center justify-between p-4">
              <span className="font-bold">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  {unreadCount} new
                </span>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="m-0" />
            <div className="max-h-[350px] overflow-y-auto">
              {notificationsLoading ? (
                <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading notifications...
                </div>
              ) : notificationsError ? (
                <div className="p-4 text-center text-xs text-destructive">
                  {notificationsError}
                </div>
              ) : notifications.length > 0 ? (
                notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    onClick={() => void openNotification(notification)}
                    disabled={markingNotificationId === notification.id}
                    className="flex cursor-pointer flex-col items-start gap-1 border-b border-border/40 p-4 last:border-0"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`text-sm font-bold ${
                          !notification.readAt ? "text-primary" : ""
                        }`}
                      >
                        {notification.title}
                      </span>
                      {!notification.readAt && (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {notification.message}
                    </p>
                    <span className="mt-1 text-[10px] text-muted-foreground/60">
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </span>
                  </DropdownMenuItem>
                ))
              ) : (
                <div className="p-8 text-center">
                  <p className="text-sm text-muted-foreground">All caught up!</p>
                </div>
              )}
            </div>
            <DropdownMenuSeparator className="m-0" />
            <DropdownMenuItem asChild className="justify-center p-3">
              <Link
                href="/notifications"
                className="text-center text-xs font-bold text-primary"
              >
                View all notifications
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 rounded-xl px-2 hover:bg-muted">
              <Avatar className="h-7 w-7 rounded-lg border border-border">
                <AvatarFallback className="gradient-brand rounded-lg text-[10px] font-bold text-white">AD</AvatarFallback>
              </Avatar>
              <div className="hidden text-left md:block">
                <p className="text-xs font-bold text-foreground">System Admin</p>
                <p className="text-[10px] text-muted-foreground">Superuser</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 rounded-xl border-border bg-card p-1 shadow-xl">
            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem className="rounded-lg px-2 py-1.5 text-sm">
              <User className="mr-2 h-3.5 w-3.5" />
              Admin Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem
              className="rounded-lg px-2 py-1.5 text-sm text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-3.5 w-3.5" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
