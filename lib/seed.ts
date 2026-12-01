import type { BusinessType, Settings } from "./types";

export function defaultSettings(businessType: BusinessType = "retail"): Settings {
  const now = Date.now();
  return {
    businessType,
    shopName: "My Shop",
    address: "",
    phone: "",
    ownerId: "Owner",
    momoNumber: "",
    momoNetwork: "",
    taxInclusive: true,
    taxRate: 0,
    receiptFooter: "",
    theme: "dark",
    nextOrderNo: 1,
    createdAt: now,
    retailSubtype: "provision",
    catalogVersions: {},
  };
}
