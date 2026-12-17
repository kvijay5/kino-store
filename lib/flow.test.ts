import { describe, expect, it } from "vitest";
import { FLOW_STEPS, getActiveFlowStepIndex } from "@/lib/flow";

describe("FLOW_STEPS and getActiveFlowStepIndex", () => {
  it("defines the 5 canonical flow steps in order", () => {
    expect(
      FLOW_STEPS.map((step) => `${step.number} ${step.label}`)
    ).toEqual(["01 SHOP", "02 BAG", "03 OFFERS", "04 PAY", "05 DONE"]);
  });

  it("resolves the active step index for every route", () => {
    expect(getActiveFlowStepIndex("/")).toBe(0);
    expect(getActiveFlowStepIndex("/bag")).toBe(1);
    expect(getActiveFlowStepIndex("/coupons")).toBe(2);
    expect(getActiveFlowStepIndex("/checkout")).toBe(3);
    expect(getActiveFlowStepIndex("/success")).toBe(4);
    expect(getActiveFlowStepIndex("/checkout/")).toBe(3);
  });
});
