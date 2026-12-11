"use client";

import AdminSidebar from "./AdminSidebar";
import AdminDashboardHeader from "./AdminDashboardHeader";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AdminSidebar />
      <div className="flex flex-1 flex-col pl-72">
        <AdminDashboardHeader />
        <main className="flex-1 overflow-y-auto px-8 py-8">
          {children}
        </main>
      </div>
      <div className="pointer-events-none fixed left-1/4 top-0 -z-10 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px]" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 -z-10 h-[600px] w-[600px] rounded-full bg-primary/5 blur-[140px]" />
    </div>
  );
}
