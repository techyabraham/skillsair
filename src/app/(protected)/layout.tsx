import React from "react";
import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { Header } from "@/components/layout/Header";
import { AccessBanner } from "@/components/billing/AccessBanner";
import { RenewalPrompt } from "@/components/billing/RenewalPrompt";
import { StartNowBanner } from "@/components/dashboard/StartNowBanner";
import { AllAccessBanner } from "@/components/dashboard/AllAccessBanner";
import { LearnerTabBar, TabBarSpacer } from "@/components/layout/LearnerTabBar";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";

// The learner area is private: never indexed, whatever a page inside sets.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-neutral-50 flex flex-col">
        <Header />
        <AllAccessBanner />
        <AccessBanner />
        <StartNowBanner />
        <div className="flex flex-1">
          <div className="hidden lg:flex">
            <DashboardSidebar />
          </div>
          <main className="flex-1 min-w-0 overflow-auto">
            {children}
            <TabBarSpacer />
          </main>
        </div>
        <InstallPrompt />
        <RenewalPrompt />
        <LearnerTabBar />
      </div>
    </AuthGuard>
  );
}
