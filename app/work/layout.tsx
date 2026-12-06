import { Navbar } from "@/components/Navbar";
import { PageMinimizeTransition } from "@/components/PageMinimizeTransition";

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen w-full bg-[#00A3FF]">
      <Navbar visible={true} />
      <PageMinimizeTransition>{children}</PageMinimizeTransition>
    </div>
  );
}