"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";

const themeChangeEvent = "veridict-theme-change";

function getThemeSnapshot() {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  return false;
}

function subscribeThemeChange(callback: () => void) {
  window.addEventListener(themeChangeEvent, callback);
  return () => window.removeEventListener(themeChangeEvent, callback);
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribeThemeChange, getThemeSnapshot, getServerSnapshot);

  function toggle() {
    const next = !dark;
    localStorage.setItem("veridict-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
    window.dispatchEvent(new Event(themeChangeEvent));
  }

  return (
    <Button aria-label="Toggle theme" aria-pressed={dark} onClick={toggle} size="icon" variant="outline">
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </Button>
  );
}
