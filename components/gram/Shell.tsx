"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Bookmark, Compass, Home, Moon, PlusSquare, Sun } from "lucide-react";
import { useGram } from "@/utils/gram/store";
import { Avatar } from "./Avatar";
import { cn } from "@/utils";
import type { ReactNode } from "react";

const links = [
  { href: "/gram", label: "Home", icon: Home, exact: true },
  { href: "/gram/explore", label: "Explore", icon: Compass },
  { href: "/gram/create", label: "Create", icon: PlusSquare },
  { href: "/gram/saved", label: "Saved", icon: Bookmark },
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-[linear-gradient(45deg,#f09433,#dc2743,#bc1888)] bg-clip-text text-transparent font-semibold tracking-tight",
        className
      )}
    >
      Gram
    </span>
  );
}

function useIsActive() {
  const pathname = usePathname();
  return (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function Shell({ children }: { children: ReactNode }) {
  const { currentUser } = useGram();
  const { theme, setTheme } = useTheme();
  const isActive = useIsActive();
  const profileHref = `/gram/u/${currentUser.username}`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur">
        <Link href="/gram">
          <Wordmark className="text-xl" />
        </Link>
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-full p-2 hover:bg-accent"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </header>

      {/* Desktop sidebar */}
      <nav className="hidden md:flex fixed inset-y-0 left-0 z-40 w-[76px] xl:w-60 flex-col border-r border-border bg-background px-3 py-6">
        <Link href="/gram" className="mb-8 px-2">
          <Wordmark className="hidden xl:inline text-2xl" />
          <span className="xl:hidden inline-block size-8 rounded-lg bg-[linear-gradient(45deg,#f09433,#dc2743,#bc1888)]" />
        </Link>

        <ul className="flex flex-col gap-1">
          {links.map(({ href, label, icon: Icon, exact }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-accent",
                  isActive(href, exact) && "font-semibold"
                )}
              >
                <Icon className={cn("size-6 shrink-0", isActive(href, exact) && "stroke-[2.5]")} />
                <span className="hidden xl:inline">{label}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={profileHref}
              className={cn(
                "flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-accent",
                isActive(profileHref) && "font-semibold"
              )}
            >
              <Avatar user={currentUser} size="sm" className="shrink-0" />
              <span className="hidden xl:inline">Profile</span>
            </Link>
          </li>
        </ul>

        <div className="mt-auto flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex items-center gap-4 rounded-lg px-3 py-3 text-left transition-colors hover:bg-accent"
          >
            {theme === "dark" ? <Sun className="size-6" /> : <Moon className="size-6" />}
            <span className="hidden xl:inline">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
          <Link
            href="/"
            className="hidden xl:block px-3 py-2 text-xs text-muted-foreground hover:underline"
          >
            ← Back to the EVI starter
          </Link>
        </div>
      </nav>

      <main className="md:pl-[76px] xl:pl-60 pb-16 md:pb-0">{children}</main>

      {/* Mobile bottom tabs */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t border-border bg-background/90 py-2 backdrop-blur">
        {links.map(({ href, label, icon: Icon, exact }) => (
          <Link key={href} href={href} className="p-2" aria-label={label}>
            <Icon className={cn("size-6", isActive(href, exact) && "stroke-[2.5]")} />
          </Link>
        ))}
        <Link href={profileHref} className="p-2" aria-label="Profile">
          <span className={cn("block rounded-full", isActive(profileHref) && "ring-2 ring-foreground")}>
            <Avatar user={currentUser} size="sm" />
          </span>
        </Link>
      </nav>
    </div>
  );
}
