"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const links = [
  { href: "/generators", label: "Studio" },
  { href: "/", label: "Directory" },
  { href: "/sources", label: "Sources" },
];

function toggleTheme() {
  const next = document.documentElement.classList.toggle("dark");
  localStorage.setItem("cast-theme", next ? "dark" : "light");
}

export function Header() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="font-serif text-[1.7rem] leading-none tracking-tight">
          Cast
        </Link>
        <p className="hidden text-sm text-muted sm:block">Free avatars for player accounts</p>
        <nav className="ml-auto flex items-center gap-1">
          {links.map((link) => {
            const active = link.href === "/" ? path === "/" : path.startsWith(link.href);
            const studio = link.href === "/generators";
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm",
                  studio && !active && "bg-ink text-bg",
                  studio && active && "bg-ink text-bg",
                  !studio && active && "bg-plate text-ink",
                  !studio && !active && "text-muted hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={toggleTheme}
            className="ml-1 grid h-9 w-9 place-items-center rounded-full border border-line text-sm"
            aria-label="Toggle colour theme"
          >
            <span className="dark:hidden" aria-hidden>
              ◐
            </span>
            <span className="hidden dark:inline" aria-hidden>
              ◑
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
