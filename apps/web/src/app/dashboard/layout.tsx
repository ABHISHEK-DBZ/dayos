import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { MobileNav } from "@/components/MobileNav";
import { DashboardAuthGuard } from "@/components/DashboardAuthGuard";
import { DashboardTransition } from "@/components/DashboardTransition";
import { FluidDashboardLayer } from "@/components/FluidDashboardLayer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardAuthGuard>
      <div className="flex h-screen overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200 relative">
        <FluidDashboardLayer />
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative z-20">
          <Topbar />
          <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 overflow-y-auto">
            <DashboardTransition>{children}</DashboardTransition>
          </main>
        </div>
        <MobileNav />
      </div>
    </DashboardAuthGuard>
  );
}
