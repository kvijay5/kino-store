export interface FlowStep {
  number: string;
  label: string;
  href: "/" | "/bag" | "/coupons" | "/checkout" | "/success";
  description: string;
}

export const FLOW_STEPS: readonly FlowStep[] = [
  {
    number: "01",
    label: "SHOP",
    href: "/",
    description: "Select 35mm film rolls",
  },
  {
    number: "02",
    label: "BAG",
    href: "/bag",
    description: "Inspect frame count & stock",
  },
  {
    number: "03",
    label: "OFFERS",
    href: "/coupons",
    description: "Apply cold-storage lab codes",
  },
  {
    number: "04",
    label: "PAY",
    href: "/checkout",
    description: "Confirm slip & dispatch",
  },
  {
    number: "05",
    label: "DONE",
    href: "/success",
    description: "Lab receipt & tracking",
  },
] as const;

export function getActiveFlowStepIndex(pathname: string | null | undefined): number {
  if (!pathname) {
    return 0;
  }

  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const exactIndex = FLOW_STEPS.findIndex((step) => step.href === normalized);
  if (exactIndex !== -1) {
    return exactIndex;
  }

  const prefixIndex = FLOW_STEPS.findIndex(
    (step) => step.href !== "/" && normalized.startsWith(`${step.href}/`)
  );

  return prefixIndex !== -1 ? prefixIndex : 0;
}
