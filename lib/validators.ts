import type { Address } from "@/types";

export type CardNetwork = "Visa" | "Mastercard" | "RuPay";

const UPI_REGEX =
  /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,62}[a-zA-Z0-9]@[a-zA-Z][a-zA-Z0-9]{1,23}$/;
const EXPIRY_REGEX = /^(0[1-9]|1[0-2])\/(\d{2})$/;
const POSTAL_CODE_REGEX = /^[1-9]\d{5}$/;

export function isValidUpiId(value: string): boolean {
  return UPI_REGEX.test(value.trim());
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function detectCardNetwork(raw: string): CardNetwork | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) {
    return null;
  }

  if (/^(508|60|65|81|82)/.test(digits)) {
    return "RuPay";
  }

  if (/^4/.test(digits)) {
    return "Visa";
  }

  if (/^5[1-5]/.test(digits)) {
    return "Mastercard";
  }

  if (digits.length >= 4) {
    const prefix4 = Number(digits.slice(0, 4));
    if (prefix4 >= 2221 && prefix4 <= 2720) {
      return "Mastercard";
    }
  }

  return null;
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidExpiry(
  value: string,
  referenceDate: Date = new Date()
): boolean {
  const match = EXPIRY_REGEX.exec(value.trim());
  if (!match) {
    return false;
  }

  const month = Number(match[1]);
  const fullYear = 2000 + Number(match[2]);

  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;

  if (fullYear > currentYear) {
    return true;
  }

  return fullYear === currentYear && month >= currentMonth;
}

export interface CardFormInput {
  number: string;
  expiry: string;
  cvv: string;
  name: string;
}

export interface CardFormValidation {
  ok: boolean;
  errors: Partial<Record<keyof CardFormInput, string>>;
}

export function validateCardForm(
  form: CardFormInput,
  referenceDate: Date = new Date()
): CardFormValidation {
  const errors: Partial<Record<keyof CardFormInput, string>> = {};

  const digits = form.number.replace(/\D/g, "");
  const network = detectCardNetwork(digits);
  if (digits.length !== 16 || !network) {
    errors.number = "Enter a valid 16-digit Visa, Mastercard, or RuPay number.";
  }

  if (!isValidExpiry(form.expiry, referenceDate)) {
    errors.expiry = "Enter a valid non-expired MM/YY date.";
  }

  if (!/^\d{3}$/.test(form.cvv.trim())) {
    errors.cvv = "Enter a valid 3-digit CVV.";
  }

  if (form.name.trim().length < 2) {
    errors.name = "Enter the cardholder name.";
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}

export function isValidCardForm(
  form: CardFormInput,
  referenceDate: Date = new Date()
): boolean {
  return validateCardForm(form, referenceDate).ok;
}

export interface AddressValidationResult {
  ok: boolean;
  errors: Partial<Record<keyof Address, string>>;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function validateAddressForm(
  address: Partial<Address>
): AddressValidationResult {
  const errors: Partial<Record<keyof Address, string>> = {};

  if (!address.fullName || address.fullName.trim().length < 2) {
    errors.fullName = "Enter the recipient's full name.";
  }

  const normalizedPhone = normalizeIndianPhone(address.phone ?? "");
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number.";
  }

  if (!address.line1 || address.line1.trim().length < 5) {
    errors.line1 = "Enter a complete street or flat address.";
  }

  if (!address.city || address.city.trim().length < 2) {
    errors.city = "Enter a city name.";
  }

  if (!address.state || address.state.trim().length < 2) {
    errors.state = "Enter a state or union territory.";
  }

  const postalCode = (address.postalCode ?? "").trim();
  if (!POSTAL_CODE_REGEX.test(postalCode)) {
    errors.postalCode = "Enter a valid 6-digit PIN code.";
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}
