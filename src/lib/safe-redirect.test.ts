import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("allows relative app paths", () => {
    expect(safeRedirectPath("/dashboard/settings")).toBe("/dashboard/settings");
    expect(safeRedirectPath("/reset-password?x=1")).toBe("/reset-password?x=1");
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "dashboard",
    "",
    "/a\nb",
    "/a\\b",
    null,
    undefined,
    42,
  ])("rejects unsafe value %j", (value) => {
    expect(safeRedirectPath(value)).toBe("/dashboard");
  });

  it("uses the provided fallback", () => {
    expect(safeRedirectPath("//x", "/login")).toBe("/login");
  });
});
