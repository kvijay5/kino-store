import type { Address, BagLine, OrderRecord, PaymentMethod } from "@/types";

export const STORAGE_KEY = "kino:v1:state";

export interface PersistedStoreState {
  bag: BagLine[];
  appliedCouponCode: string | null;
  addresses: Address[];
  selectedAddressId: string;
  lastOrder: OrderRecord | null;
  lastPaymentMethod: PaymentMethod;
}

const VALID_PAYMENT_METHODS = new Set<PaymentMethod>([
  "upi",
  "card",
  "netbanking",
  "cod",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeBag(rawBag: unknown): BagLine[] {
  if (!Array.isArray(rawBag)) {
    return [];
  }

  const lines: BagLine[] = [];
  for (const item of rawBag) {
    if (!isRecord(item)) continue;
    if (
      typeof item.productId === "string" &&
      typeof item.variantId === "string" &&
      typeof item.quantity === "number" &&
      Number.isFinite(item.quantity) &&
      item.quantity > 0
    ) {
      lines.push({
        productId: item.productId,
        variantId: item.variantId,
        quantity: Math.floor(item.quantity),
      });
    }
  }
  return lines;
}

function sanitizeAddresses(rawAddresses: unknown): Address[] | undefined {
  if (!Array.isArray(rawAddresses)) {
    return undefined;
  }

  const valid = rawAddresses.filter(
    (item): item is Address =>
      isRecord(item) &&
      typeof item.id === "string" &&
      typeof item.label === "string" &&
      typeof item.fullName === "string" &&
      typeof item.phone === "string" &&
      typeof item.line1 === "string" &&
      typeof item.city === "string" &&
      typeof item.state === "string" &&
      typeof item.postalCode === "string"
  );

  return valid.length > 0 ? valid : undefined;
}

export function sanitizePersistedState(
  raw: unknown
): Partial<PersistedStoreState> | null {
  if (!isRecord(raw)) {
    return null;
  }

  const parsed: Partial<PersistedStoreState> = {};

  if ("bag" in raw) {
    parsed.bag = sanitizeBag(raw.bag);
  }

  if (
    raw.appliedCouponCode === null ||
    typeof raw.appliedCouponCode === "string"
  ) {
    parsed.appliedCouponCode = raw.appliedCouponCode;
  }

  const addresses = sanitizeAddresses(raw.addresses);
  if (addresses) {
    parsed.addresses = addresses;
  }

  if (typeof raw.selectedAddressId === "string") {
    parsed.selectedAddressId = raw.selectedAddressId;
  }

  if (
    raw.lastOrder === null ||
    (isRecord(raw.lastOrder) &&
      typeof raw.lastOrder.id === "string" &&
      typeof raw.lastOrder.orderNumber === "string")
  ) {
    parsed.lastOrder = raw.lastOrder as OrderRecord | null;
  }

  if (
    typeof raw.lastPaymentMethod === "string" &&
    VALID_PAYMENT_METHODS.has(raw.lastPaymentMethod as PaymentMethod)
  ) {
    parsed.lastPaymentMethod = raw.lastPaymentMethod as PaymentMethod;
  }

  return parsed;
}

export function readStoredState(): Partial<PersistedStoreState> | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawText = window.localStorage.getItem(STORAGE_KEY);
    if (!rawText) {
      return null;
    }
    const parsed: unknown = JSON.parse(rawText);
    return sanitizePersistedState(parsed);
  } catch {
    return null;
  }
}

export function writeStoredState(state: PersistedStoreState): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredState(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage quota or security restrictions.
  }
}
