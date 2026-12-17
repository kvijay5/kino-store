import type { Address, Bank, UpiApp } from "@/types";

export const ALL_BANKS: readonly Bank[] = [
  { id: "hdfc", code: "HDFC", name: "HDFC Bank", shortName: "HDFC", popular: true },
  { id: "icici", code: "ICIC", name: "ICICI Bank", shortName: "ICICI", popular: true },
  { id: "sbi", code: "SBIN", name: "State Bank of India", shortName: "SBI", popular: true },
  { id: "axis", code: "UTIB", name: "Axis Bank", shortName: "Axis", popular: true },
  { id: "kotak", code: "KKBK", name: "Kotak Mahindra Bank", shortName: "Kotak" },
  { id: "pnb", code: "PUNB", name: "Punjab National Bank", shortName: "PNB" },
  { id: "bob", code: "BARB", name: "Bank of Baroda", shortName: "BoB" },
  { id: "indusind", code: "INDB", name: "IndusInd Bank", shortName: "IndusInd" },
  { id: "yes", code: "YESB", name: "Yes Bank", shortName: "Yes Bank" },
  { id: "canara", code: "CNRB", name: "Canara Bank", shortName: "Canara" },
  { id: "union", code: "UBIN", name: "Union Bank of India", shortName: "Union Bank" },
  { id: "idfc", code: "IDFB", name: "IDFC First Bank", shortName: "IDFC First" },
  { id: "federal", code: "FDRL", name: "Federal Bank", shortName: "Federal" },
  { id: "boi", code: "BKID", name: "Bank of India", shortName: "BoI" },
] as const;

export const POPULAR_BANKS: readonly Bank[] = ALL_BANKS.filter((bank) => bank.popular);

export const UPI_APPS: readonly UpiApp[] = [
  { id: "gpay", name: "Google Pay", handleSuffix: "@okhdfcbank" },
  { id: "phonepe", name: "PhonePe", handleSuffix: "@ybl" },
  { id: "paytm", name: "Paytm", handleSuffix: "@ptsbi" },
] as const;

export const DEFAULT_ADDRESSES: readonly Address[] = [
  {
    id: "addr-jaipur-studio",
    label: "Studio · Default",
    fullName: "Kruti Vijay",
    phone: "+91 98290 44120",
    line1: "B-14, Panch Batti, Mirza Ismail Road",
    line2: "Near Cine Mall, C-Scheme",
    city: "Jaipur",
    state: "Rajasthan",
    postalCode: "302001",
    isDefault: true,
  },
  {
    id: "addr-bengaluru-lab",
    label: "Darkroom Annex",
    fullName: "Kruti Vijay",
    phone: "+91 98290 44120",
    line1: "42, 12th Main Road, HAL 2nd Stage",
    line2: "Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560038",
    isDefault: false,
  },
] as const;
