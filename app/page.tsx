import { PixelSkyHero } from "@/components/PixelSkyHero";
import { WorkSection } from "@/components/WorkSection";
import { BuiltToMoveSection } from "@/components/BuiltToMoveSection";
import { BeyondWorkSection } from "@/components/BeyondWorkSection";
import { TasteNotesSection } from "@/components/TasteNotesSection";
import { SmallTalkSection } from "@/components/SmallTalkSection";
import { FooterSection } from "@/components/FooterSection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <PixelSkyHero />
      <WorkSection />
      <BuiltToMoveSection />
      <BeyondWorkSection />
      <TasteNotesSection />
      <SmallTalkSection />
      <FooterSection />
    </main>
  );
}