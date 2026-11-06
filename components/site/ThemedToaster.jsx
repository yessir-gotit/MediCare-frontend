"use client";

import { Toaster } from "sonner";
import { useDarkTheme } from "@/lib/theme";

export function ThemedToaster() {
  const dark = useDarkTheme();
  return (
    <Toaster
      position="top-center"
      richColors
      closeButton
      theme={dark ? "dark" : "light"}
    />
  );
}