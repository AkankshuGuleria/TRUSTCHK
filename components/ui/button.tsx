import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "glass" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[transform,box-shadow,background-color,color,opacity] duration-300 ease-out-expo active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Clay pill with the tri-colour mix: extruded highlight + inner shadow.
  primary:
    "bg-tri-mix bg-[length:180%_100%] bg-left text-ink-950 shadow-clay-sm hover:bg-right hover:shadow-[0_18px_40px_-12px_rgba(255,106,61,.55)] [transition:background-position_.6s_cubic-bezier(.16,1,.3,1),transform_.3s,box-shadow_.3s]",
  glass: "glass text-fg hover:bg-white/10",
  ghost: "text-fg-muted hover:bg-white/5 hover:text-fg",
  danger: "bg-risk-high/15 text-risk-high ring-1 ring-risk-high/40 hover:bg-risk-high/25",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-14 px-7 text-base",
};

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

export function Button({ variant = "primary", size = "md", className, children, ...props }: Common & ComponentProps<"button">) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </Link>
  );
}
