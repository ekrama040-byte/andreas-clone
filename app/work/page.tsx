import { WorkGridContent } from "@/components/WorkSection";

export default function WorkPage() {
  return (
    <main className="min-h-screen bg-white pt-28 pb-28">
      <section
        id="work"
        className="relative z-20 mx-auto max-w-[1360px] px-6 sm:px-10"
      >
        <div className="mb-12">
          <h1 className="font-sans text-[clamp(2.8rem,5.5vw,4.5rem)] leading-none font-medium tracking-[-0.035em] text-[#0d0d0d]">
            Work
          </h1>
          <p className="mt-3 max-w-[460px] text-[15px] leading-[1.55] text-[#525252] sm:text-[16px]">
            Selected case studies, design systems, and experiments in motion.
          </p>
        </div>

        <WorkGridContent />
      </section>
    </main>
  );
}