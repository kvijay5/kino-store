import { describe, expect, it } from "vitest";
import {
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  isValidCardForm,
  isValidExpiry,
  isValidUpiId,
  validateAddressForm,
} from "@/lib/validators";

describe("UPI validation", () => {
  it("accepts valid strict name@handle UPI IDs and rejects invalid or email-like IDs", () => {
    expect(isValidUpiId("kruti@okhdfcbank")).toBe(true);
    expect(isValidUpiId("kruti.vijay_99@ybl")).toBe(true);
    expect(isValidUpiId("9829044120@ptsbi")).toBe(true);
    expect(isValidUpiId("  ab@sbi  ")).toBe(true);

    expect(isValidUpiId("")).toBe(false);
    expect(isValidUpiId("kruti")).toBe(false);
    expect(isValidUpiId("kruti@")).toBe(false);
    expect(isValidUpiId("@okhdfcbank")).toBe(false);
    expect(isValidUpiId("a@ybl")).toBe(false);
    expect(isValidUpiId("kruti@a")).toBe(false);
    expect(isValidUpiId("kruti@gmail.com")).toBe(false);
    expect(isValidUpiId("kruti vijay@ybl")).toBe(false);
    expect(isValidUpiId("kruti@@ybl")).toBe(false);
  });
});

describe("Card formatting, network detection, and expiry validation", () => {
  it("formats card numbers in groups of four up to 16 digits", () => {
    expect(formatCardNumber("4111111111111111")).toBe("4111 1111 1111 1111");
    expect(formatCardNumber("4111-1111-1111-111199")).toBe(
      "4111 1111 1111 1111"
    );
    expect(formatCardNumber("543210")).toBe("5432 10");
  });

  it("detects Visa, Mastercard, and RuPay BIN ranges accurately", () => {
    expect(detectCardNetwork("4111 1111 1111 1111")).toBe("Visa");
    expect(detectCardNetwork("5100 0000 0000 0000")).toBe("Mastercard");
    expect(detectCardNetwork("5599 0000 0000 0000")).toBe("Mastercard");
    expect(detectCardNetwork("2221 0000 0000 0000")).toBe("Mastercard");
    expect(detectCardNetwork("2720 9999 9999 9999")).toBe("Mastercard");
    expect(detectCardNetwork("2220 0000 0000 0000")).toBeNull();

    expect(detectCardNetwork("6070 0000 0000 0000")).toBe("RuPay");
    expect(detectCardNetwork("6521 0000 0000 0000")).toBe("RuPay");
    expect(detectCardNetwork("8100 0000 0000 0000")).toBe("RuPay");
    expect(detectCardNetwork("8200 0000 0000 0000")).toBe("RuPay");
    expect(detectCardNetwork("5085 0000 0000 0000")).toBe("RuPay");

    expect(detectCardNetwork("3700 0000 0000 000")).toBeNull();
    expect(detectCardNetwork("")).toBeNull();
  });

  it("formats MM/YY and rejects expired or out-of-range dates", () => {
    expect(formatExpiry("0829")).toBe("08/29");
    expect(formatExpiry("12")).toBe("12");

    const dec2026 = new Date("2026-12-18T00:00:00.000Z");
    expect(isValidExpiry("12/26", dec2026)).toBe(true);
    expect(isValidExpiry("01/27", dec2026)).toBe(true);
    expect(isValidExpiry("11/26", dec2026)).toBe(false);
    expect(isValidExpiry("12/25", dec2026)).toBe(false);
    expect(isValidExpiry("13/28", dec2026)).toBe(false);
    expect(isValidExpiry("00/28", dec2026)).toBe(false);
    expect(isValidExpiry("1/28", dec2026)).toBe(false);
  });

  it("validates full card forms and Indian delivery addresses", () => {
    const dec2026 = new Date("2026-12-18T00:00:00.000Z");

    expect(
      isValidCardForm(
        {
          number: "4111 1111 1111 1111",
          expiry: "08/28",
          cvv: "424",
          name: "Kruti Vijay",
        },
        dec2026
      )
    ).toBe(true);

    expect(
      isValidCardForm(
        {
          number: "4111 1111 1111",
          expiry: "08/28",
          cvv: "424",
          name: "Kruti Vijay",
        },
        dec2026
      )
    ).toBe(false);

    expect(
      validateAddressForm({
        fullName: "Kruti Vijay",
        phone: "+91 98290 44120",
        line1: "B-14, Panch Batti, MI Road",
        city: "Jaipur",
        state: "Rajasthan",
        postalCode: "302001",
      }).ok
    ).toBe(true);

    const invalidAddr = validateAddressForm({
      fullName: "A",
      phone: "12345",
      line1: "abc",
      city: "",
      state: "",
      postalCode: "012345",
    });
    expect(invalidAddr.ok).toBe(false);
    expect(invalidAddr.errors.phone).toBeDefined();
    expect(invalidAddr.errors.postalCode).toBeDefined();
  });
});
