"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("utabiri_theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event("utabiri-theme"));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="grid h-8 w-8 place-items-center rounded-full border border-line bg-panel text-mut transition hover:border-brand/40 hover:text-brand dark:text-slate-300 dark:hover:text-white cursor-pointer"
    >
      {dark ? <SunIcon width={15} height={15} /> : <MoonIcon width={15} height={15} />}
    </button>
  );
}
