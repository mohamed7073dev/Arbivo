import { describe, expect, it } from "vitest";
import { calculatorInputSchema, saveAnalysisSchema, toProfitInput } from "./analysis";
import { changePasswordSchema, loginSchema, registerSchema } from "./auth";
import { preferencesSchema } from "./settings";

const UUID = "11111111-1111-4111-8111-111111111111";

describe("auth schemas", () => {
  it("normalises email", () => {
    const r = loginSchema.parse({ email: "  Me@Example.COM ", password: "x" });
    expect(r.email).toBe("me@example.com");
  });

  it("requires matching, reasonably strong passwords on register", () => {
    const ok = registerSchema.safeParse({
      displayName: "Sam",
      email: "sam@example.com",
      password: "resell123",
      confirmPassword: "resell123",
    });
    expect(ok.success).toBe(true);

    const weak = registerSchema.safeParse({
      displayName: "Sam",
      email: "sam@example.com",
      password: "short",
      confirmPassword: "short",
    });
    expect(weak.success).toBe(false);

    const mismatch = registerSchema.safeParse({
      displayName: "Sam",
      email: "sam@example.com",
      password: "resell123",
      confirmPassword: "resell124",
    });
    expect(mismatch.success).toBe(false);
  });

  it("rejects reusing the current password", () => {
    const r = changePasswordSchema.safeParse({
      currentPassword: "resell123",
      password: "resell123",
      confirmPassword: "resell123",
    });
    expect(r.success).toBe(false);
  });
});

describe("calculator schema", () => {
  it("converts form strings to cents and treats empty optional fields as zero", () => {
    const r = calculatorInputSchema.parse({
      purchasePrice: "250",
      resalePrice: "$400.00",
      sellingFeePercent: "13.25%",
      fixedFees: "",
      shipping: "15",
    });
    expect(toProfitInput(r)).toEqual({
      purchasePriceCents: 25_000,
      resalePriceCents: 40_000,
      sellingFeePercent: 13.25,
      fixedFeesCents: 0,
      shippingCents: 1_500,
      repairCents: 0,
      transportCents: 0,
      otherCents: 0,
      desiredProfitCents: 0,
    });
  });

  it.each([
    [{ purchasePrice: "-5" }, "purchasePrice"],
    [{ resalePrice: "" }, "resalePrice"],
    [{ sellingFeePercent: "101" }, "sellingFeePercent"],
    [{ sellingFeePercent: "1.234" }, "sellingFeePercent"],
    [{ shipping: "abc" }, "shipping"],
  ])("rejects invalid input %j", (patch, field) => {
    const r = calculatorInputSchema.safeParse({
      purchasePrice: "1",
      resalePrice: "2",
      sellingFeePercent: "10",
      ...patch,
    });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].path[0]).toBe(field);
  });

  it("requires a category and condition to save", () => {
    const base = { purchasePrice: "1", resalePrice: "2", sellingFeePercent: "10" };
    expect(saveAnalysisSchema.safeParse({ ...base, productId: "" }).success).toBe(false);
    const ok = saveAnalysisSchema.parse({
      ...base,
      categoryId: UUID,
      productId: "",
      condition: "used_good",
    });
    expect(ok.productId).toBeNull();
    expect(ok.title).toBe("");
  });
});

describe("preferences schema", () => {
  it("parses preferences with checkboxes", () => {
    const r = preferencesSchema.parse({
      defaultSellingFeePercent: "13.25",
      defaultShippingCost: "12.5",
      defaultDesiredProfit: "",
      currency: "USD",
      theme: "dark",
      notifyProductUpdates: "on",
    });
    expect(r).toMatchObject({
      defaultSellingFeePercent: 13.25,
      defaultShippingCost: 1250,
      defaultDesiredProfit: 0,
      notifyProductUpdates: true,
      notifyDealAlerts: false,
    });
  });

  it("rejects unsupported currencies", () => {
    expect(
      preferencesSchema.safeParse({
        defaultSellingFeePercent: "0",
        currency: "EUR",
        theme: "dark",
      }).success,
    ).toBe(false);
  });
});

describe("echoFields", () => {
  it("never echoes password fields back to the browser", async () => {
    const { echoFields } = await import("./common");
    expect(
      echoFields({
        email: "a@b.co",
        password: "x",
        confirmPassword: "y",
        currentPassword: "z",
        $ACTION_ID: "1",
      }),
    ).toEqual({ email: "a@b.co" });
  });
});
