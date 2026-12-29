"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { HomeHeader } from "@/components/home/HomeHeader";
import { CursorAura } from "@/components/home/CursorAura";
import { ScrollRuler } from "@/components/home/ScrollRuler";
import { HomeHero } from "@/components/home/HomeHero";
import { ScrollColorStory } from "@/components/home/ScrollColorStory";
import { Exploded3DStack } from "@/components/home/Exploded3DStack";
import { PremotioLibrarySplit } from "@/components/home/PremotioLibrarySplit";
import { PremotioCategories } from "@/components/home/PremotioCategories";
import { PremotioShortcut } from "@/components/home/PremotioShortcut";
import { CrossDeviceSection } from "@/components/home/CrossDeviceSection";
import { PremotioAgentsStage } from "@/components/home/PremotioAgentsStage";
import { WorkspaceExplorer } from "@/components/home/WorkspaceExplorer";
import { HomeFooter } from "@/components/home/HomeFooter";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      router.replace("/dashboard/");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      <CursorAura />
      <ScrollRuler />
      <HomeHeader />
      <main>
        <HomeHero />
        <ScrollColorStory />
        <Exploded3DStack />
        <PremotioLibrarySplit />
        <PremotioCategories />
        <PremotioShortcut />
        <CrossDeviceSection />
        <PremotioAgentsStage />
        <WorkspaceExplorer />
      </main>
      <HomeFooter />
    </div>
  );
}
