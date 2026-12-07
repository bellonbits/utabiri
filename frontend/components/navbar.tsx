"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { clearSession, useSession } from "@/lib/session";
import { ArrowUpRightIcon, MenuIcon, SearchIcon, XIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { label: "Briefing", href: "/briefing" },
  { label: "Insights", href: "/insights" },
  { label: "Commodities", href: "/commodities" },
  { label: "Macro", href: "/macro" },
  { label: "Bills", href: "/bills" },
  { label: "Sports", href: "/sports" },
  { label: "Live", href: "/live" },
  { label: "Predictor", href: "/predictor" },
  { label: "Games", href: "/games" },
  { label: "Leaderboard", href: "/leaderboard" },
];

export function Navbar() {
  const user = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const close = () => setMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-panel/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-3 px-4">
          <Link href="/" onClick={close} className="flex items-center gap-2 text-[#0f172a] dark:text-white shrink-0">
            <Image
              src="/logo-mark.png"
              alt="Utabiri"
              width={34}
              height={43}
              priority
              className="h-8 w-auto"
            />
            <span className="font-[family-name:var(--font-editorial)] text-xl font-extrabold lowercase tracking-tight">
              utabiri
            </span>
          </Link>

          <span className="hidden h-5 w-px bg-line md:block" />

          <nav className="hidden items-center gap-0.5 md:flex overflow-x-auto no-scrollbar">
            {links.map((l) => {
              const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
              return (
                <Link
                  key={l.label}
                  href={l.href}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                    active
                      ? "bg-[#0f172a] text-white dark:bg-white dark:text-[#0f172a]"
                      : "text-mut hover:bg-panel-2 hover:text-[#0f172a] dark:hover:text-white"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            {user?.is_admin && (
              <Link
                href="/admin"
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                  pathname.startsWith("/admin")
                    ? "bg-[#042a27] text-[#d2ff3a]"
                    : "text-gold hover:bg-panel-2"
                }`}
              >
                Admin
              </Link>
            )}
          </nav>

          {/* desktop search */}
          <div className="ml-auto hidden min-w-0 max-w-[220px] flex-1 items-center gap-2 rounded-full border border-line bg-panel-2 px-3 py-1.5 xl:flex">
            <SearchIcon className="shrink-0 text-mut-2" width={14} height={14} />
            <input
              placeholder="Search markets & sports"
              className="w-full bg-transparent text-xs outline-none placeholder:text-mut-2 text-[#0f172a] dark:text-white"
            />
            <kbd className="rounded border border-line px-1.5 text-[10px] text-mut-2">/</kbd>
          </div>

          <div className="ml-auto flex items-center gap-2 xl:ml-0">
            <ThemeToggle />

            {/* desktop auth */}
            {user ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  href="/account"
                  className="max-w-[120px] truncate rounded-full border border-line bg-panel-2 px-3 py-1.5 text-xs font-bold text-[#0f172a] dark:text-white hover:border-brand/40"
                >
                  {user.display_name}
                </Link>
                <button
                  onClick={() => clearSession()}
                  className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-mut transition hover:text-[#0f172a] dark:hover:text-white cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  href="/login"
                  className="rounded-full px-3 py-1.5 text-xs font-bold text-mut transition hover:text-[#0f172a] dark:hover:text-white"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#d2ff3a] hover:bg-[#dcff63] pl-4 pr-1.5 py-1 text-[11px] font-bold uppercase tracking-[0.10em] text-[#0f172a] shadow-sm transition active:scale-95"
                >
                  <span>Get Started</span>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-[#0f172a] text-white">
                    <ArrowUpRightIcon width={12} height={12} />
                  </span>
                </Link>
              </div>
            )}

            {/* hamburger */}
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="rounded-full p-2 text-mut hover:text-[#0f172a] dark:hover:text-white md:hidden"
              aria-label="Toggle menu"
            >
              {menuOpen ? <XIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      {/* mobile overlay menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={close} />

          <div className="absolute inset-x-0 top-0 max-h-[90dvh] overflow-y-auto border-b border-line bg-panel shadow-2xl">
            <div className="flex h-14 items-center gap-3 px-4 border-b border-line">
              <Link href="/" onClick={close} className="flex items-center gap-2 text-[#0f172a] dark:text-white">
                <Image src="/logo-mark.png" alt="Utabiri" width={28} height={35} className="h-8 w-auto" />
                <span className="font-[family-name:var(--font-editorial)] text-xl font-extrabold lowercase tracking-tight">utabiri</span>
              </Link>
              <div className="ml-auto flex items-center gap-2">
                <ThemeToggle />
                <button onClick={close} aria-label="Close menu" className="rounded-full p-2 text-mut hover:text-[#0f172a] dark:hover:text-white">
                  <XIcon />
                </button>
              </div>
            </div>

            <nav className="flex flex-col px-3 py-2 divide-y divide-line">
              {links.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  onClick={close}
                  className="px-4 py-3 text-sm font-bold text-[#0f172a] dark:text-white hover:bg-panel-2"
                >
                  {l.label}
                </Link>
              ))}
              {user?.is_admin && (
                <Link
                  href="/admin"
                  onClick={close}
                  className="px-4 py-3 text-sm font-bold text-gold hover:bg-panel-2"
                >
                  Admin
                </Link>
              )}
            </nav>

            <div className="border-t border-line px-4 py-4 bg-panel-2">
              {user ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[#0f172a] dark:text-white">{user.display_name}</p>
                    <Link
                      href="/account"
                      onClick={close}
                      className="rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white"
                    >
                      Account
                    </Link>
                  </div>
                  <button
                    onClick={() => { clearSession(); close(); }}
                    className="mt-1 w-full rounded-full border border-line bg-panel py-2.5 text-xs font-bold text-mut hover:text-[#0f172a] dark:hover:text-white"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Link
                    href="/login"
                    onClick={close}
                    className="flex-1 rounded-full border border-line bg-panel py-2.5 text-center text-xs font-bold text-[#0f172a] dark:text-white hover:bg-panel-2"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/register"
                    onClick={close}
                    className="flex-1 rounded-full bg-[#d2ff3a] py-2.5 text-center text-xs font-bold uppercase tracking-wider text-[#0f172a]"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
