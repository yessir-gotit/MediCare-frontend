"use client";

import { useSyncExternalStore } from "react";

// Module-level store so every consumer (toggles, toaster) stays in sync.
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isDark() {
  return document.documentElement.classList.contains("dark");
}

export function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // storage blocked: the choice just won't survive reload
  }
  listeners.forEach((listener) => listener());
}

export function useDarkTheme() {
  return useSyncExternalStore(subscribe, isDark, () => false);
}