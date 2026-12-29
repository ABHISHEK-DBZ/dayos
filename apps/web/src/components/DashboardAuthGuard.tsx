"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

export function DashboardAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, token, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && (!token || !user)) {
      router.replace("/login");
    }
  }, [isLoading, token, user, router]);

  if (isLoading || !token || !user) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-[14px] text-[var(--text-muted)]">
          <span className="w-5 h-5 rounded-full border-2 border-[var(--text-muted)] border-t-[var(--text-primary)] animate-spin" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
