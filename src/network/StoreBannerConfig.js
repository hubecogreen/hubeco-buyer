export const storeBannerApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

const isUatApi = (storeBannerApiBaseUrl || "").toLowerCase().includes("api-uat.hubeco.market");

export const storeBannerVendorSlug =
  process.env.NEXT_PUBLIC_STORE_BANNER_VENDOR_SLUG ||
  (isUatApi ? "ssrec" : "indowud-nfc-pvt-ltd-1");
