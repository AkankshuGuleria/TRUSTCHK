"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";

export type NavbarMenuItem = {
  href: string;
  label: string;
  children?: { href: string; label: string; description?: string }[];
};

export function HoveredLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("text-fg-muted transition-colors hover:text-fg", className)}>
      {children}
    </Link>
  );
}

export function NavbarMenu({
  items,
  brand,
  actions,
}: {
  items: NavbarMenuItem[];
  brand: ReactNode;
  actions?: ReactNode;
}) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hadMobileFocus = useRef(false);
  const scrolledRef = useRef(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = useReducedMotionSafe();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (value) => {
    const next = value > 20;
    if (next !== scrolledRef.current) {
      scrolledRef.current = next;
      setScrolled(next);
    }
  });

  useEffect(() => {
    const next = scrollY.get() > 20;
    scrolledRef.current = next;
    setScrolled(next);
  }, [scrollY]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenDropdown(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) {
      if (hadMobileFocus.current) {
        hadMobileFocus.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }

    hadMobileFocus.current = true;
    const getFocusable = () =>
      Array.from(
        mobileMenuRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
    getFocusable()[0]?.focus();

    const onMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onMenuKeyDown);
    return () => document.removeEventListener("keydown", onMenuKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <header ref={rootRef} className={cn("merged-header pointer-events-none fixed inset-x-0 top-0 z-header px-3 pt-2 md:px-6", scrolled && "merged-header-scrolled")}>
        <motion.nav
          aria-label="Primary"
          initial={reduceMotion ? false : { y: -32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.3, delay: reduceMotion ? 0 : 0.1, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "pointer-events-auto mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-3 transition-[height] duration-300",
            scrolled ? "h-[60px]" : "h-16",
          )}
        >
          {brand}

          <ul className="hidden items-center gap-0.5 lg:flex">
            {items.map((item) => {
              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`) ||
                item.children?.some((child) => pathname === child.href || pathname.startsWith(`${child.href}/`));
              const hasChildren = Boolean(item.children?.length);
              return (
                <li key={item.href} className="relative">
                  {hasChildren ? (
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(openDropdown === item.href ? null : item.href)}
                      aria-expanded={openDropdown === item.href}
                      className={cn(
                        "relative z-10 flex items-center gap-1 rounded-full px-3 py-2 text-sm transition-colors",
                        active ? "text-fg" : "text-fg-muted hover:text-fg",
                      )}
                    >
                      {item.label}
                      <ChevronDown className={cn("size-3.5 transition-transform", openDropdown === item.href && "rotate-180")} />
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      className={cn(
                        "relative z-10 block rounded-full px-3 py-2 text-sm transition-colors",
                        active ? "text-fg" : "text-fg-muted hover:text-fg",
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  )}
                  {active ? (
                    <motion.span
                      layoutId="tc-nav-active"
                      className="absolute inset-0 -z-0 rounded-full bg-white/[0.07] ring-1 ring-white/[0.08]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  <AnimatePresence>
                    {hasChildren && openDropdown === item.href ? (
                      <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: reduceMotion ? 0 : 0.18 }}
                        className="glass-strong absolute left-1/2 top-[calc(100%+14px)] w-72 -translate-x-1/2 rounded-2xl p-2"
                      >
                        {item.children?.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setOpenDropdown(null)}
                            className="block rounded-xl px-3 py-3 hover:bg-white/[0.06]"
                          >
                            <span className="block text-sm font-semibold text-fg">{child.label}</span>
                            {child.description ? (
                              <span className="mt-1 block text-xs leading-5 text-fg-dim">{child.description}</span>
                            ) : null}
                          </Link>
                        ))}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1.5">
            <div className="hidden sm:flex">{actions}</div>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              className="grid size-11 place-items-center rounded-full text-fg hover:bg-white/[0.06] lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </motion.nav>
      </header>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            ref={mobileMenuRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            className="fixed inset-0 z-overlay overflow-y-auto bg-ink-950/95 backdrop-blur-2xl lg:hidden"
            onClick={(event) => {
              if (event.target === event.currentTarget) setMobileOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-4 grid size-11 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-fg hover:bg-white/[0.09] sm:right-6 sm:top-5"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
            <nav aria-label="Mobile" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-24">
              <ul className="divide-y divide-white/[0.07]">
                {items.map((item, index) => (
                  <motion.li
                    key={item.href}
                    initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: reduceMotion ? 0 : 0.04 * index,
                      duration: reduceMotion ? 0 : 0.45,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {item.children?.length ? (
                      <MobileExpandableItem
                        item={item}
                        onNavigate={() => setMobileOpen(false)}
                        reduceMotion={reduceMotion}
                      />
                    ) : (
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-16 items-center justify-between text-xl font-semibold text-fg"
                      >
                        {item.label}
                        <span aria-hidden className="text-fg-dim">↗</span>
                      </Link>
                    )}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6">{actions}</div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function MobileExpandableItem({
  item,
  onNavigate,
  reduceMotion,
}: {
  item: NavbarMenuItem;
  onNavigate: () => void;
  reduceMotion: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-16 w-full items-center justify-between text-xl font-semibold text-fg"
        aria-expanded={open}
      >
        {item.label}
        <ChevronDown className={cn("size-5 text-fg-dim transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open ? (
            <motion.div
              initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
              exit={reduceMotion ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="overflow-hidden"
          >
            {item.children?.map((child) => (
              <Link
                key={child.href}
                href={child.href}
                onClick={onNavigate}
                className="block py-3 pl-4 text-base text-fg-muted"
              >
                {child.label}
                {child.description ? <span className="mt-1 block text-sm text-fg-dim">{child.description}</span> : null}
              </Link>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
