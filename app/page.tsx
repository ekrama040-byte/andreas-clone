import { HeroWorkStage } from "@/components/HeroWorkStage";
import { PixelSkyHero } from "@/components/PixelSkyHero";
import { WorkSection } from "@/components/WorkSection";
import { BuiltToMoveSection } from "@/components/BuiltToMoveSection";
import { FooterSection } from "@/components/FooterSection";
import { BeyondWorkSection } from "@/components/BeyondWorkSection";
import { TasteNotesSection } from "@/components/TasteNotesSection";
import { SmallTalkSection } from "@/components/SmallTalkSection"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroWorkStage hero={<PixelSkyHero />} work={<WorkSection />}>
        <BuiltToMoveSection />
         <BeyondWorkSection />
         <TasteNotesSection />
          <SmallTalkSection />
        <FooterSection />
      </HeroWorkStage>
    </main>
  );
}