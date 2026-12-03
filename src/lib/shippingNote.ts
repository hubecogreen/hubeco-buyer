// Shown for products whose shipping is not charged in the app (the vendor admin approved
// "Shipping charged through the application? No"): the cart, checkout, order page and invoice.
export const SHIPPING_AT_DELIVERY_TEXT =
  "Delivery charges will be payable by the buyer at the time of dispatch.";

// Products saved before the field existed have no value and count as "charged in the app",
// so only an explicit false means "added at delivery". Never infer this from a 0 shipping
// amount: a vendor can have a real 0 rate for some distances.
export const isShippingAtDelivery = (shippingIncluded?: boolean | null) =>
  shippingIncluded === false;
