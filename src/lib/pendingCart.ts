// Cart items a guest added before logging in. Saved in the browser and moved to the
// real (server) cart right after login, by PendingCartSync in MainLayout.

import { setCookie } from "cookies-next";

const KEY = "pendingCart";

export type PendingCartItem = { product: string; quantity: number };

export function readPendingCart(): PendingCartItem[] {
  try {
    const items = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function clearPendingCart() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

/** Adds the item (or increases its quantity if already saved). */
export function savePendingCartItem(product: string, quantity: number) {
  if (!product) return;
  const qty = Number(quantity) > 0 ? Number(quantity) : 1;
  const items = readPendingCart();
  const existing = items.find((item) => item.product === product);
  if (existing) existing.quantity += qty;
  else items.push({ product, quantity: qty });
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
}

/** Only same-site paths, so ?redirect= can't send users to another website. */
export function safeRedirectPath(value: string | null | undefined, fallback = "/") {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

/**
 * Guest clicked Add to Cart: keep the item and send them to login.
 * After login they come back to the cart with the item in it.
 */
export function addToCartAsGuest(
  product: string,
  quantity: number,
  router: { push: (href: string) => void },
  notify?: (message: string) => void
) {
  savePendingCartItem(product, quantity);
  // Header badge reads this cookie; the server cart replaces it after login.
  setCookie("CartCount", readPendingCart().length);
  notify?.("Please login to continue. Your item has been saved to the cart.");
  router.push(`/login?redirect=${encodeURIComponent("/cart")}`);
}
