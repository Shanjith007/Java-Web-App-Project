import type { ReactNode } from "react";
import Link from "next/link";
import { SidebarProvider, Sidebar, SidebarInset, SidebarContent } from "@/components/ui/sidebar";
import { Header } from "@/components/header";
import { DashboardNav } from "@/components/dashboard-nav";
import { Compass } from "lucide-react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar>
        <SidebarContent className="p-2">
          <div className="mb-4 flex items-center justify-center gap-2 p-4 group-data-[collapsible=icon]:hidden">
            <Compass className="h-8 w-8 text-sidebar-primary" />
            <h2 className="text-2xl font-semibold text-sidebar-foreground">
              <Link href="/dashboard">Academic Compass</Link>
            </h2>
          </div>
          <DashboardNav />
        </SidebarContent>
      </Sidebar>
      <div className="flex flex-1 flex-col">
        <Header />
        <SidebarInset className="p-4 md:p-6 lg:p-8">{children}</SidebarInset>
      </div>
    </SidebarProvider>
  );
}
