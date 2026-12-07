import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { FooterSection } from "@/components/FooterSection";
import { NoteArtCanvas } from "@/components/NoteArtCanvas";
import { NOTE_PALETTES, TASTE_NOTES } from "@/lib/notesData";

export function generateStaticParams() {
  return TASTE_NOTES.map((note) => ({
    slug: note.slug,
  }));
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = TASTE_NOTES.find((n) => n.slug === slug);
  if (!note) notFound();

  const accent = NOTE_PALETTES[note.tone].deep;

  return (
    <div className="min-h-screen w-full bg-white text-[#0d0d0d]">
      <Navbar visible={true} />

      <article className="mx-auto max-w-[740px] px-6 pt-32 pb-24 sm:px-10 sm:pt-36">
        <Link
          href="/writing"
          className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f5] px-4 py-2 text-[13px] font-medium text-[#262626] transition-colors hover:bg-[#eaeaea]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All notes
        </Link>

        <header className="mt-8">
          <div
            style={{ color: accent }}
            className="flex items-center gap-3 text-[13px] font-medium tabular-nums"
          >
            <span>Note {note.number}</span>
            <span>·</span>
            <time>{note.date}</time>
            <span>·</span>
            <span>{note.category}</span>
          </div>

          <h1 className="mt-3 font-serif text-[clamp(2.2rem,4.5vw,3.4rem)] leading-[1.06] italic font-normal tracking-[-0.025em] text-[#0d0d0d]">
            {note.title}
          </h1>

          <p className="mt-4 text-[18px] leading-[1.55] text-[#525252]">
            {note.summary}
          </p>
        </header>

        <div className="mt-10 max-w-[340px] overflow-hidden">
          <NoteArtCanvas
            tone={note.tone}
            scene={note.scene}
            seed={note.seed}
          />
        </div>

        <div className="mt-10 space-y-5 text-[16.5px] leading-[1.7] text-[#333333]">
          {note.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </article>

      <FooterSection />
    </div>
  );
}