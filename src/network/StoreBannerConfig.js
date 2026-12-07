const appApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.hubeco.market";

export const storeBannerApiBaseUrl =
  process.env.NEXT_PUBLIC_STORE_BANNER_API_BASE_URL || appApiBaseUrl;

const isUatApi = storeBannerApiBaseUrl.toLowerCase().includes("api-uat.hubeco.market");

export const storeBannerVendorSlug =
  process.env.NEXT_PUBLIC_STORE_BANNER_VENDOR_SLUG ||
  (isUatApi ? "spa-enterprises-2" : "indowud-nfc-pvt-ltd-1");
