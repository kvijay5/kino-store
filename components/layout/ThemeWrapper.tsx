"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { getThemeForPathname } from "@/lib/theme";

export interface ThemeWrapperProps {
  children: ReactNode;
}

export function ThemeWrapper({ children }: ThemeWrapperProps) {
  const pathname = usePathname();
  const theme = getThemeForPathname(pathname);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div
      data-theme={theme}
      className="w-full min-w-0 flex-1 flex flex-col bg-kino-bg text-kino-text selection:bg-kino-active-bg selection:text-kino-active-ink kino-transition"
    >
      {children}
    </div>
  );
}
