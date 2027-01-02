import { CapabilitiesSection } from "@/app/components/home/CapabilitiesSection";
import { ClosingSection } from "@/app/components/home/ClosingSection";
import { ContestsSection } from "@/app/components/home/ContestsSection";
import { HeroSection } from "@/app/components/home/HeroSection";
import { PracticeSection } from "@/app/components/home/PracticeSection";
import { ProgressSection } from "@/app/components/home/ProgressSection";

export function Home() {
  return (
    <>
      <HeroSection />
      <CapabilitiesSection />
      <PracticeSection />
      <ProgressSection />
      <ContestsSection />
      <ClosingSection />
    </>
  );
}
