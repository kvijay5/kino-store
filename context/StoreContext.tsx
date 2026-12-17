"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { DEFAULT_ADDRESSES } from "@/data/banks";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import {
  validateManualCoupon,
  type ManualCouponValidationResult,
} from "@/lib/coupons";
import { formatINR, getEstimatedDeliveryDate } from "@/lib/format";
import { computeTotals } from "@/lib/pricing";
import {
  readStoredState,
  STORAGE_KEY,
  sanitizePersistedState,
  writeStoredState,
  type PersistedStoreState,
} from "@/lib/storage";
import type {
  Address,
  BagLine,
  Coupon,
  OrderLineSnapshot,
  OrderRecord,
  PaymentMethod,
  ToastMessage,
  Totals,
} from "@/types";

export interface StoreState {
  bag: BagLine[];
  appliedCouponCode: string | null;
  addresses: Address[];
  selectedAddressId: string;
  lastOrder: OrderRecord | null;
  lastPaymentMethod: PaymentMethod;
  hydrated: boolean;
  toasts: ToastMessage[];
  shutterFlashTick: number;
}

type StoreAction =
  | {
      type: "HYDRATE";
      payload: Partial<PersistedStoreState> | null;
      couponToastId: string;
    }
  | {
      type: "SYNC_FROM_STORAGE";
      payload: Partial<PersistedStoreState> | null;
    }
  | {
      type: "ADD_TO_BAG";
      productId: string;
      variantId: string;
      quantity: number;
      toast?: ToastMessage;
      couponToastId: string;
    }
  | {
      type: "UPDATE_QUANTITY";
      productId: string;
      variantId: string;
      quantity: number;
      couponToastId: string;
    }
  | {
      type: "REMOVE_FROM_BAG";
      productId: string;
      variantId: string;
      toast?: ToastMessage;
      couponToastId: string;
    }
  | {
      type: "RESTORE_BAG_LINE";
      line: BagLine;
      index: number;
      dismissToastId?: string;
      couponToastId: string;
    }
  | {
      type: "CHANGE_VARIANT";
      productId: string;
      fromVariantId: string;
      toVariantId: string;
      couponToastId: string;
    }
  | { type: "APPLY_COUPON"; code: string; toast?: ToastMessage }
  | { type: "REMOVE_COUPON"; toast?: ToastMessage }
  | { type: "SELECT_ADDRESS"; addressId: string }
  | { type: "ADD_ADDRESS"; address: Address; toast?: ToastMessage }
  | { type: "UPDATE_ADDRESS"; address: Address; toast?: ToastMessage }
  | { type: "SET_PAYMENT_METHOD"; method: PaymentMethod }
  | { type: "PLACE_ORDER"; order: OrderRecord }
  | { type: "CLEAR_BAG_AND_COUPON" }
  | { type: "PUSH_TOAST"; toast: ToastMessage }
  | { type: "DISMISS_TOAST"; id: string };

const DEFAULT_SELECTED_ADDRESS_ID =
  DEFAULT_ADDRESSES.find((address) => address.isDefault)?.id ??
  DEFAULT_ADDRESSES[0].id;

export const INITIAL_STORE_STATE: StoreState = {
  bag: [],
  appliedCouponCode: null,
  addresses: [...DEFAULT_ADDRESSES],
  selectedAddressId: DEFAULT_SELECTED_ADDRESS_ID,
  lastOrder: null,
  lastPaymentMethod: "upi",
  hydrated: false,
  toasts: [],
  shutterFlashTick: 0,
};

function findCouponByCode(code: string | null): Coupon | null {
  if (!code) {
    return null;
  }
  return (
    COUPONS.find((coupon) => coupon.code.toUpperCase() === code.toUpperCase()) ??
    null
  );
}

function reconcileCouponAfterBagChange(
  nextBag: BagLine[],
  currentCode: string | null,
  couponToastId: string
): {
  appliedCouponCode: string | null;
  couponToast: ToastMessage | null;
} {
  if (!currentCode) {
    return { appliedCouponCode: null, couponToast: null };
  }

  const coupon = findCouponByCode(currentCode);
  const { subtotal } = computeTotals(nextBag, null);

  if (!coupon) {
    return {
      appliedCouponCode: null,
      couponToast: {
        id: couponToastId,
        title: `${currentCode} removed`,
        description: "This promo code is no longer active.",
        tone: "warning",
      },
    };
  }

  if (subtotal < coupon.minOrder) {
    return {
      appliedCouponCode: null,
      couponToast: {
        id: couponToastId,
        title: `${coupon.code} removed`,
        description:
          subtotal === 0
            ? "Your bag is empty, so the coupon was cleared."
            : `Subtotal dropped below minimum order of ${formatINR(coupon.minOrder)}.`,
        tone: "warning",
      },
    };
  }

  return { appliedCouponCode: coupon.code, couponToast: null };
}

function mergeToastQueue(
  existing: ToastMessage[],
  ...additions: Array<ToastMessage | null | undefined>
): ToastMessage[] {
  const valid = additions.filter((item): item is ToastMessage => Boolean(item));
  if (valid.length === 0) {
    return existing;
  }
  return [...existing, ...valid];
}

function resolvePersistedFallback(
  payload: Partial<PersistedStoreState> | null
): Pick<
  StoreState,
  | "bag"
  | "appliedCouponCode"
  | "addresses"
  | "selectedAddressId"
  | "lastOrder"
  | "lastPaymentMethod"
> {
  const addresses = payload?.addresses ?? [...DEFAULT_ADDRESSES];
  const hasSelected =
    payload?.selectedAddressId &&
    addresses.some((address) => address.id === payload.selectedAddressId);

  const selectedAddressId = hasSelected
    ? (payload?.selectedAddressId as string)
    : (addresses.find((address) => address.isDefault)?.id ?? addresses[0].id);

  return {
    bag: payload?.bag ?? [],
    appliedCouponCode: payload?.appliedCouponCode ?? null,
    addresses,
    selectedAddressId,
    lastOrder: payload?.lastOrder ?? null,
    lastPaymentMethod: payload?.lastPaymentMethod ?? "upi",
  };
}

export function storeReducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case "HYDRATE": {
      const next = resolvePersistedFallback(action.payload);
      const { appliedCouponCode, couponToast } = reconcileCouponAfterBagChange(
        next.bag,
        next.appliedCouponCode,
        action.couponToastId
      );
      return {
        ...state,
        ...next,
        appliedCouponCode,
        hydrated: true,
        toasts: mergeToastQueue(state.toasts, couponToast),
      };
    }

    case "SYNC_FROM_STORAGE": {
      const next = resolvePersistedFallback(action.payload);
      return {
        ...state,
        ...next,
        hydrated: true,
      };
    }

    case "ADD_TO_BAG": {
      const qty = Math.max(1, Math.floor(action.quantity));
      const existingIndex = state.bag.findIndex(
        (line) =>
          line.productId === action.productId &&
          line.variantId === action.variantId
      );

      const nextBag =
        existingIndex >= 0
          ? state.bag.map((line, index) =>
              index === existingIndex
                ? { ...line, quantity: line.quantity + qty }
                : line
            )
          : [
              ...state.bag,
              {
                productId: action.productId,
                variantId: action.variantId,
                quantity: qty,
              },
            ];

      const { appliedCouponCode, couponToast } = reconcileCouponAfterBagChange(
        nextBag,
        state.appliedCouponCode,
        action.couponToastId
      );

      return {
        ...state,
        bag: nextBag,
        appliedCouponCode,
        shutterFlashTick: state.shutterFlashTick + 1,
        toasts: mergeToastQueue(state.toasts, action.toast, couponToast),
      };
    }

    case "UPDATE_QUANTITY": {
      const nextQty = Math.floor(action.quantity);
      const nextBag =
        nextQty <= 0
          ? state.bag.filter(
              (line) =>
                !(
                  line.productId === action.productId &&
                  line.variantId === action.variantId
                )
            )
          : state.bag.map((line) =>
              line.productId === action.productId &&
              line.variantId === action.variantId
                ? { ...line, quantity: nextQty }
                : line
            );

      const { appliedCouponCode, couponToast } = reconcileCouponAfterBagChange(
        nextBag,
        state.appliedCouponCode,
        action.couponToastId
      );

      return {
        ...state,
        bag: nextBag,
        appliedCouponCode,
        toasts: mergeToastQueue(state.toasts, couponToast),
      };
    }

    case "REMOVE_FROM_BAG": {
      const nextBag = state.bag.filter(
        (line) =>
          !(
            line.productId === action.productId &&
            line.variantId === action.variantId
          )
      );

      const { appliedCouponCode, couponToast } = reconcileCouponAfterBagChange(
        nextBag,
        state.appliedCouponCode,
        action.couponToastId
      );

      return {
        ...state,
        bag: nextBag,
        appliedCouponCode,
        toasts: mergeToastQueue(state.toasts, action.toast, couponToast),
      };
    }

    case "RESTORE_BAG_LINE": {
      const filteredToasts = action.dismissToastId
        ? state.toasts.filter((toast) => toast.id !== action.dismissToastId)
        : state.toasts;

      const existingIndex = state.bag.findIndex(
        (item) =>
          item.productId === action.line.productId &&
          item.variantId === action.line.variantId
      );

      let nextBag: BagLine[];
      if (existingIndex >= 0) {
        nextBag = state.bag.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + action.line.quantity }
            : item
        );
      } else {
        const insertAt = Math.max(0, Math.min(action.index, state.bag.length));
        nextBag = [
          ...state.bag.slice(0, insertAt),
          action.line,
          ...state.bag.slice(insertAt),
        ];
      }

      const { appliedCouponCode, couponToast } = reconcileCouponAfterBagChange(
        nextBag,
        state.appliedCouponCode,
        action.couponToastId
      );

      return {
        ...state,
        bag: nextBag,
        appliedCouponCode,
        toasts: mergeToastQueue(filteredToasts, couponToast),
      };
    }

    case "CHANGE_VARIANT": {
      if (action.fromVariantId === action.toVariantId) {
        return state;
      }

      const sourceIndex = state.bag.findIndex(
        (line) =>
          line.productId === action.productId &&
          line.variantId === action.fromVariantId
      );
      if (sourceIndex === -1) {
        return state;
      }

      const sourceLine = state.bag[sourceIndex];
      const targetIndex = state.bag.findIndex(
        (line) =>
          line.productId === action.productId &&
          line.variantId === action.toVariantId
      );

      let nextBag: BagLine[];
      if (targetIndex !== -1) {
        nextBag = state.bag
          .map((line, index) =>
            index === targetIndex
              ? { ...line, quantity: line.quantity + sourceLine.quantity }
              : line
          )
          .filter((_, index) => index !== sourceIndex);
      } else {
        nextBag = state.bag.map((line, index) =>
          index === sourceIndex
            ? { ...line, variantId: action.toVariantId }
            : line
        );
      }

      const { appliedCouponCode, couponToast } = reconcileCouponAfterBagChange(
        nextBag,
        state.appliedCouponCode,
        action.couponToastId
      );

      return {
        ...state,
        bag: nextBag,
        appliedCouponCode,
        toasts: mergeToastQueue(state.toasts, couponToast),
      };
    }

    case "APPLY_COUPON":
      return {
        ...state,
        appliedCouponCode: action.code,
        toasts: mergeToastQueue(state.toasts, action.toast),
      };

    case "REMOVE_COUPON":
      return {
        ...state,
        appliedCouponCode: null,
        toasts: mergeToastQueue(state.toasts, action.toast),
      };

    case "SELECT_ADDRESS":
      return {
        ...state,
        selectedAddressId: action.addressId,
      };

    case "ADD_ADDRESS":
      return {
        ...state,
        addresses: [action.address, ...state.addresses],
        selectedAddressId: action.address.id,
        toasts: mergeToastQueue(state.toasts, action.toast),
      };

    case "UPDATE_ADDRESS":
      return {
        ...state,
        addresses: state.addresses.map((address) =>
          address.id === action.address.id ? action.address : address
        ),
        toasts: mergeToastQueue(state.toasts, action.toast),
      };

    case "SET_PAYMENT_METHOD":
      return {
        ...state,
        lastPaymentMethod: action.method,
      };

    case "PLACE_ORDER":
      return {
        ...state,
        bag: [],
        appliedCouponCode: null,
        lastOrder: action.order,
        lastPaymentMethod: action.order.paymentMethod,
      };

    case "CLEAR_BAG_AND_COUPON":
      return {
        ...state,
        bag: [],
        appliedCouponCode: null,
      };

    case "PUSH_TOAST":
      return {
        ...state,
        toasts: mergeToastQueue(state.toasts, action.toast),
      };

    case "DISMISS_TOAST":
      return {
        ...state,
        toasts: state.toasts.filter((toast) => toast.id !== action.id),
      };

    default:
      return state;
  }
}

export interface PlaceOrderInput {
  paymentMethod: PaymentMethod;
  paymentDetail: string;
  address?: Address;
}

export interface StoreContextValue {
  state: StoreState;
  totals: Totals;
  appliedCoupon: Coupon | null;
  selectedAddress: Address;
  addToBag: (productId: string, variantId?: string, quantity?: number) => void;
  updateQuantity: (
    productId: string,
    variantId: string,
    quantity: number
  ) => void;
  removeFromBag: (productId: string, variantId: string) => void;
  changeVariant: (
    productId: string,
    fromVariantId: string,
    toVariantId: string
  ) => void;
  applyCoupon: (code: string) => ManualCouponValidationResult;
  removeCoupon: () => void;
  selectAddress: (addressId: string) => void;
  addAddress: (address: Omit<Address, "id">) => Address;
  updateAddress: (address: Address) => void;
  setLastPaymentMethod: (method: PaymentMethod) => void;
  placeOrder: (input: PlaceOrderInput) => OrderRecord;
  recordOrder: (input: PlaceOrderInput) => OrderRecord;
  clearBagAndCoupon: () => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => string;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export interface StoreProviderProps {
  children: ReactNode;
  initialState?: Partial<StoreState>;
}

const DEFAULT_TOAST_MS = 4500;
const UNDO_TOAST_MS = 6500;

export function StoreProvider({ children, initialState }: StoreProviderProps) {
  const [state, dispatch] = useReducer(storeReducer, {
    ...INITIAL_STORE_STATE,
    ...initialState,
  });

  const stateRef = useRef(state);
  const toastCounterRef = useRef(0);
  const toastTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const lastPersistedRef = useRef<string | null>(null);
  const skipNextHydrateRef = useRef(Boolean(initialState?.hydrated));

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const nextId = useCallback((prefix: string): string => {
    toastCounterRef.current += 1;
    return `${prefix}-${toastCounterRef.current}`;
  }, []);

  useEffect(() => {
    if (skipNextHydrateRef.current) {
      return;
    }
    const stored = readStoredState();
    if (stored) {
      const merged = resolvePersistedFallback(stored);
      lastPersistedRef.current = JSON.stringify(merged);
    }
    dispatch({
      type: "HYDRATE",
      payload: stored,
      couponToastId: nextId("kino-toast"),
    });
  }, [nextId]);

  useEffect(() => {
    if (!state.hydrated) {
      return;
    }

    const persisted: PersistedStoreState = {
      bag: state.bag,
      appliedCouponCode: state.appliedCouponCode,
      addresses: state.addresses,
      selectedAddressId: state.selectedAddressId,
      lastOrder: state.lastOrder,
      lastPaymentMethod: state.lastPaymentMethod,
    };

    const serialized = JSON.stringify(persisted);
    if (serialized !== lastPersistedRef.current) {
      lastPersistedRef.current = serialized;
      writeStoredState(persisted);
    }
  }, [
    state.hydrated,
    state.bag,
    state.appliedCouponCode,
    state.addresses,
    state.selectedAddressId,
    state.lastOrder,
    state.lastPaymentMethod,
  ]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEY) {
        return;
      }

      if (event.newValue === null) {
        lastPersistedRef.current = null;
        dispatch({ type: "SYNC_FROM_STORAGE", payload: null });
        return;
      }

      try {
        const raw: unknown = JSON.parse(event.newValue);
        const sanitized = sanitizePersistedState(raw);
        if (sanitized) {
          lastPersistedRef.current = JSON.stringify(
            resolvePersistedFallback(sanitized)
          );
          dispatch({ type: "SYNC_FROM_STORAGE", payload: sanitized });
        }
      } catch {
        // Ignore malformed cross-tab payloads.
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    const activeIds = new Set(state.toasts.map((toast) => toast.id));
    const timers = toastTimersRef.current;

    for (const [id, timer] of timers.entries()) {
      if (!activeIds.has(id)) {
        clearTimeout(timer);
        timers.delete(id);
      }
    }

    for (const toast of state.toasts) {
      if (!timers.has(toast.id)) {
        const timeoutMs = toast.action ? UNDO_TOAST_MS : DEFAULT_TOAST_MS;
        const timer = setTimeout(() => {
          timers.delete(toast.id);
          dispatch({ type: "DISMISS_TOAST", id: toast.id });
        }, timeoutMs);
        timers.set(toast.id, timer);
      }
    }
  }, [state.toasts]);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const appliedCoupon = useMemo(
    () => findCouponByCode(state.appliedCouponCode),
    [state.appliedCouponCode]
  );

  const totals = useMemo(
    () => computeTotals(state.bag, appliedCoupon),
    [state.bag, appliedCoupon]
  );

  const selectedAddress = useMemo(
    () =>
      state.addresses.find(
        (address) => address.id === state.selectedAddressId
      ) ?? state.addresses[0],
    [state.addresses, state.selectedAddressId]
  );

  const addToBag = useCallback(
    (productId: string, variantId?: string, quantity = 1) => {
      const product = PRODUCTS.find((item) => item.id === productId);
      if (!product) {
        return;
      }

      const resolvedVariant =
        product.variants.find((variant) => variant.id === variantId) ??
        product.variants[0];

      dispatch({
        type: "ADD_TO_BAG",
        productId: product.id,
        variantId: resolvedVariant.id,
        quantity,
        couponToastId: nextId("kino-toast"),
        toast: {
          id: nextId("kino-toast"),
          title: `Added ${product.name}`,
          description: `${resolvedVariant.label} · ${formatINR(resolvedVariant.price ?? product.price)}`,
          tone: "success",
        },
      });
    },
    [nextId]
  );

  const removeFromBag = useCallback(
    (productId: string, variantId: string) => {
      const currentBag = stateRef.current.bag;
      const existingIndex = currentBag.findIndex(
        (line) => line.productId === productId && line.variantId === variantId
      );
      if (existingIndex === -1) {
        return;
      }

      const existingLine = currentBag[existingIndex];
      const product = PRODUCTS.find((item) => item.id === productId);
      const variant = product?.variants.find((v) => v.id === variantId);
      const toastId = nextId("kino-toast");

      dispatch({
        type: "REMOVE_FROM_BAG",
        productId,
        variantId,
        couponToastId: nextId("kino-toast"),
        toast: {
          id: toastId,
          title: product ? `Removed ${product.name}` : "Removed item from bag",
          description: variant
            ? `${variant.label} · Qty ${existingLine.quantity}`
            : `Qty ${existingLine.quantity}`,
          action: {
            label: "Undo",
            onClick: () => {
              dispatch({
                type: "RESTORE_BAG_LINE",
                line: existingLine,
                index: existingIndex,
                dismissToastId: toastId,
                couponToastId: nextId("kino-toast"),
              });
            },
          },
        },
      });
    },
    [nextId]
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromBag(productId, variantId);
        return;
      }

      dispatch({
        type: "UPDATE_QUANTITY",
        productId,
        variantId,
        quantity,
        couponToastId: nextId("kino-toast"),
      });
    },
    [nextId, removeFromBag]
  );

  const changeVariant = useCallback(
    (productId: string, fromVariantId: string, toVariantId: string) => {
      dispatch({
        type: "CHANGE_VARIANT",
        productId,
        fromVariantId,
        toVariantId,
        couponToastId: nextId("kino-toast"),
      });
    },
    [nextId]
  );

  const applyCoupon = useCallback(
    (code: string): ManualCouponValidationResult => {
      const currentTotals = computeTotals(stateRef.current.bag, null);
      const validation = validateManualCoupon(
        code,
        COUPONS,
        currentTotals.subtotal
      );

      if (!validation.ok) {
        return validation;
      }

      dispatch({
        type: "APPLY_COUPON",
        code: validation.coupon.code,
        toast: {
          id: nextId("kino-toast"),
          title: `Applied ${validation.coupon.code}`,
          description: validation.coupon.title,
          tone: "success",
        },
      });

      return validation;
    },
    [nextId]
  );

  const removeCoupon = useCallback(() => {
    const currentCode = stateRef.current.appliedCouponCode;
    if (!currentCode) {
      return;
    }

    dispatch({
      type: "REMOVE_COUPON",
      toast: {
        id: nextId("kino-toast"),
        title: `Removed ${currentCode}`,
        description: "Promo code cleared from your bag.",
      },
    });
  }, [nextId]);

  const selectAddress = useCallback((addressId: string) => {
    dispatch({ type: "SELECT_ADDRESS", addressId });
  }, []);

  const addAddress = useCallback(
    (address: Omit<Address, "id">): Address => {
      const newAddress: Address = {
        ...address,
        id: `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };

      dispatch({
        type: "ADD_ADDRESS",
        address: newAddress,
        toast: {
          id: nextId("kino-toast"),
          title: "Saved delivery address",
          description: `${newAddress.city}, ${newAddress.postalCode}`,
          tone: "success",
        },
      });

      return newAddress;
    },
    [nextId]
  );

  const updateAddress = useCallback(
    (address: Address) => {
      dispatch({
        type: "UPDATE_ADDRESS",
        address,
        toast: {
          id: nextId("kino-toast"),
          title: "Updated delivery address",
          description: `${address.city}, ${address.postalCode}`,
        },
      });
    },
    [nextId]
  );

  const setLastPaymentMethod = useCallback((method: PaymentMethod) => {
    dispatch({ type: "SET_PAYMENT_METHOD", method });
  }, []);

  const placeOrder = useCallback(
    ({ paymentMethod, paymentDetail, address }: PlaceOrderInput): OrderRecord => {
      const snapshotState = stateRef.current;
      const coupon = findCouponByCode(snapshotState.appliedCouponCode);
      const snapshotTotals = computeTotals(snapshotState.bag, coupon);

      const items: OrderLineSnapshot[] = snapshotState.bag
        .map((line) => {
          const product = PRODUCTS.find((item) => item.id === line.productId);
          if (!product) {
            return null;
          }
          const variant =
            product.variants.find((item) => item.id === line.variantId) ??
            product.variants[0];
          const unitPrice = variant.price ?? product.price;
          return {
            productId: product.id,
            variantId: variant.id,
            name: product.name,
            brand: product.brand,
            variantLabel: variant.label,
            spec: variant.spec ?? product.spec,
            quantity: line.quantity,
            unitPrice,
            lineTotal: unitPrice * line.quantity,
          };
        })
        .filter((item): item is OrderLineSnapshot => item !== null);

      const resolvedAddress =
        address ??
        snapshotState.addresses.find(
          (item) => item.id === snapshotState.selectedAddressId
        ) ??
        snapshotState.addresses[0];

      const now = new Date();
      const orderNumber = `KINO-${now.getFullYear()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

      const order: OrderRecord = {
        id: `ord-${now.getTime()}`,
        orderNumber,
        createdAt: now.toISOString(),
        estimatedDelivery: getEstimatedDeliveryDate(now),
        lines: [...snapshotState.bag],
        items,
        address: resolvedAddress,
        paymentMethod,
        paymentDetail,
        couponCode: coupon?.code,
        totals: snapshotTotals,
        status: "confirmed",
      };

      dispatch({ type: "PLACE_ORDER", order });
      return order;
    },
    []
  );

  const clearBagAndCoupon = useCallback(() => {
    dispatch({ type: "CLEAR_BAG_AND_COUPON" });
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">): string => {
      const id = nextId("kino-toast");
      dispatch({ type: "PUSH_TOAST", toast: { id, ...toast } });
      return id;
    },
    [nextId]
  );

  const dismissToast = useCallback((id: string) => {
    dispatch({ type: "DISMISS_TOAST", id });
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      totals,
      appliedCoupon,
      selectedAddress,
      addToBag,
      updateQuantity,
      removeFromBag,
      changeVariant,
      applyCoupon,
      removeCoupon,
      selectAddress,
      addAddress,
      updateAddress,
      setLastPaymentMethod,
      placeOrder,
      recordOrder: placeOrder,
      clearBagAndCoupon,
      pushToast,
      dismissToast,
    }),
    [
      state,
      totals,
      appliedCoupon,
      selectedAddress,
      addToBag,
      updateQuantity,
      removeFromBag,
      changeVariant,
      applyCoupon,
      removeCoupon,
      selectAddress,
      addAddress,
      updateAddress,
      setLastPaymentMethod,
      placeOrder,
      clearBagAndCoupon,
      pushToast,
      dismissToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used inside a StoreProvider.");
  }
  return context;
}
