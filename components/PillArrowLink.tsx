import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface PillArrowLinkProps {
  href: string;
  label: string;
  className?: string;
}

export function PillArrowLink({
  href,
  label,
  className = "",
}: PillArrowLinkProps) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 focus-visible:outline-none ${className}`}
    >
      <span className="inline-flex h-11 items-center rounded-full bg-[#0d0d0d] px-5 text-[14px] font-medium tracking-[-0.01em] text-white shadow-[0_2px_14px_rgba(0,0,0,0.14)] transition-transform duration-200 ease-out group-hover:scale-[1.02] group-active:scale-[0.98] group-focus-visible:ring-2 group-focus-visible:ring-[#0d0d0d] group-focus-visible:ring-offset-2">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0d0d0d] text-white shadow-[0_2px_14px_rgba(0,0,0,0.14)] transition-transform duration-200 ease-out group-hover:scale-105 group-hover:rotate-12 group-active:scale-95"
      >
        <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
      </span>
    </Link>
  );
}