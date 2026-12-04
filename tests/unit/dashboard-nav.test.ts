import { describe, expect, it } from "vitest";
import { isActivePath, titleForPath } from "@/config/dashboard-nav";

describe("dashboard navigation", () => {
  it("resolves page titles", () => {
    expect(titleForPath("/dashboard")).toBe("Overview");
    expect(titleForPath("/dashboard/analyzer")).toBe("Product Analyzer");
    expect(titleForPath("/dashboard/analyzer/saved")).toBe("Saved Analyses");
    expect(titleForPath("/dashboard/settings/extra")).toBe("Settings");
    expect(titleForPath("/dashboard/unknown")).toBe("Overview");
  });

  it("marks active items", () => {
    expect(isActivePath("/dashboard", "/dashboard")).toBe(true);
    expect(isActivePath("/dashboard/settings", "/dashboard")).toBe(false);
    expect(isActivePath("/dashboard/analyzer/saved", "/dashboard/analyzer")).toBe(true);
  });
});
