"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCookie, setCookie } from "cookies-next";
import { toast } from "react-hot-toast";
import useApi from "../Fetcher/useAPI";
import * as getEndpoint from "../../network/EndPoints";
import { clearPendingCart, readPendingCart } from "@/lib/pendingCart";

/**
 * Once the user is logged in (login or sign-up), moves the items they added as a guest
 * into their server cart. Runs on every page change, so it works whatever page login ends on.
 */
export default function PendingCartSync() {
  const pathname = usePathname();
  const router = useRouter();
  const { callApi } = useApi<any>();
  const running = useRef(false);

  useEffect(() => {
    if (running.current || !getCookie("token")) return;
    const items = readPendingCart();
    if (!items.length) return;

    running.current = true;
    // Cleared first so a reload mid-transfer can't add the same items twice
    clearPendingCart();

    (async () => {
      let added = 0;
      let failed = 0;
      let cartCount: number | undefined;
      for (const item of items) {
        const result: any = await callApi(getEndpoint.default.ADDTOCART, "POST", item);
        if (result?.data) {
          added++;
          cartCount = result.data.items?.length ?? cartCount;
        } else {
          failed++;
        }
      }
      if (cartCount !== undefined) setCookie("CartCount", cartCount);
      if (added) toast.success(`${added} item${added > 1 ? "s" : ""} added to your cart`);
      // e.g. out of stock or no longer available since it was saved
      if (failed) toast.error(`${failed} item${failed > 1 ? "s" : ""} could not be added to your cart`);
      router.refresh();
      running.current = false;
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
