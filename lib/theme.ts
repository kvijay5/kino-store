export type KinoTheme = "darkroom" | "paper";

export const PAPER_ROUTES = ["/checkout", "/success"] as const;
export const DARKROOM_ROUTES = ["/", "/bag", "/coupons"] as const;

export function getThemeForPathname(pathname: string | null | undefined): KinoTheme {
  if (!pathname) {
    return "darkroom";
  }

  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  const isPaperRoute = PAPER_ROUTES.some(
    (route) => normalized === route || normalized.startsWith(`${route}/`)
  );

  return isPaperRoute ? "paper" : "darkroom";
}
