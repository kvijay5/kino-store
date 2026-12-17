import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const globalsCss = readFileSync(
  path.join(process.cwd(), "app/globals.css"),
  "utf8"
);

describe("design system tokens and accessibility rules in globals.css", () => {
  it("defines exact Darkroom and Paper theme tokens", () => {
    const expectedHexTokens = [
      "#0E0B09",
      "#171310",
      "#2A231E",
      "#F3EDE3",
      "#A39A8E",
      "#FF4A1C",
      "#FFFFFF",
      "#D8CFC2",
      "#574F45",
      "#FFD60A",
    ];

    for (const token of expectedHexTokens) {
      expect(globalsCss).toContain(token);
    }
  });

  it("enforces 2px solid #FFD60A focus-visible outlines", () => {
    expect(globalsCss).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid #FFD60A/);
  });

  it("uses ink-black #0E0B09 text on #FF4A1C surfaces", () => {
    expect(globalsCss).toContain("--kino-pay-bg: #FF4A1C");
    expect(globalsCss).toContain("--kino-pay-ink: #0E0B09");
    expect(globalsCss).toMatch(
      /\.kino-on-safelight\s*\{[^}]*background-color:\s*#FF4A1C;[^}]*color:\s*#0E0B09;/
    );
  });

  it("adds matching body bottom padding for the fixed footer and reduced-motion fallbacks", () => {
    expect(globalsCss).toContain("--kino-footer-height");
    expect(globalsCss).toMatch(/body\s*\{[^}]*padding-bottom:\s*calc\(var\(--kino-footer-height\)/);
    expect(globalsCss).toContain("@media (prefers-reduced-motion: reduce)");
  });
});
