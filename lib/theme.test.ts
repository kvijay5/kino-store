import { describe, expect, it } from "vitest";
import { getThemeForPathname } from "@/lib/theme";

describe("getThemeForPathname", () => {
  it("returns darkroom for shop, bag, and coupons routes", () => {
    expect(getThemeForPathname("/")).toBe("darkroom");
    expect(getThemeForPathname("/bag")).toBe("darkroom");
    expect(getThemeForPathname("/coupons")).toBe("darkroom");
    expect(getThemeForPathname("/bag/")).toBe("darkroom");
  });

  it("returns paper for checkout and success routes", () => {
    expect(getThemeForPathname("/checkout")).toBe("paper");
    expect(getThemeForPathname("/success")).toBe("paper");
    expect(getThemeForPathname("/checkout/")).toBe("paper");
    expect(getThemeForPathname("/success/receipt")).toBe("paper");
  });

  it("defaults safely to darkroom for empty or unknown paths", () => {
    expect(getThemeForPathname(null)).toBe("darkroom");
    expect(getThemeForPathname(undefined)).toBe("darkroom");
    expect(getThemeForPathname("/unknown")).toBe("darkroom");
  });
});
