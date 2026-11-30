import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, cat = false }: { className?: string; cat?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="TrustCheck home">
      {cat ? (
        <Image src="/media/trustcheck-cat.svg" width={42} height={42} alt="" unoptimized />
      ) : (
      <span className="relative grid size-9 place-items-center overflow-hidden rounded-xl bg-[#ffad78] transition-transform duration-300 group-hover:scale-105">
        <ShieldCheck className="size-5 text-[#0b1530]" strokeWidth={2.2} aria-hidden />
      </span>
      )}
      <span className="font-display text-lg font-bold tracking-tight text-fg">
        Trust<span className="text-[#9ebaff]">Check</span>
      </span>
    </Link>
  );
}

