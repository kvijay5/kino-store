export type ProductCategory = "35mm Film" | "Cameras" | "Darkroom & Carry";

export interface ProductVariant {
  id: string;
  label: string;
  price?: number;
  mrp?: number;
  spec?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  mrp: number;
  spec: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  variantLabel: string;
  variants: ProductVariant[];
  badge?: string;
  inStock: boolean;
}

export interface BagLine {
  productId: string;
  variantId: string;
  quantity: number;
}

export type CouponType = "flat" | "percent";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  terms: string[];
  type: CouponType;
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiry: string;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface Bank {
  id: string;
  code: string;
  name: string;
  shortName: string;
  popular?: boolean;
}

export interface UpiApp {
  id: string;
  name: string;
  handleSuffix: string;
}

export type PaymentMethod = "upi" | "card" | "netbanking" | "cod";

export interface Totals {
  subtotal: number;
  mrpTotal: number;
  productSavings: number;
  couponDiscount: number;
  shipping: number;
  codFee: number;
  payable: number;
  itemCount: number;
  freeShippingGap: number;
}

export interface OrderLineSnapshot {
  productId: string;
  variantId: string;
  name: string;
  brand: string;
  variantLabel: string;
  spec: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  createdAt: string;
  estimatedDelivery: string;
  lines: BagLine[];
  items: OrderLineSnapshot[];
  address: Address;
  paymentMethod: PaymentMethod;
  paymentDetail: string;
  couponCode?: string;
  totals: Totals;
  status: "confirmed";
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: "default" | "success" | "warning" | "error";
}
