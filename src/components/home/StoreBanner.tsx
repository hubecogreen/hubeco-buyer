"use client";

import Link from "next/link";
import { useEffect, type FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie, setCookie } from "cookies-next";
import toast from "react-hot-toast";
import { normalizePath } from "@/lib/utils";
import useApi from "../Fetcher/useAPI";
import useRefreshToken from "../hooks/useRefreshToken";
import { addToCartAsGuest } from "@/lib/pendingCart";
import getEndpoint from "@/network/EndPoints";
import * as Webservices from "@/network/WebServices";
import { storeBannerApiBaseUrl, storeBannerVendorSlug } from "@/network/StoreBannerConfig";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Grid } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";

interface BannerProduct {
  productId?: string;
  variantId?: string;
  slug?: string;
  fullName?: string;
  productName?: string;
  name?: string;
  description?: string;
  image?: string;
  discountedPrice?: number | string | null;
  platformPrice?: number | string | null;
  mrp?: number | string | null;
  unit?: string;
  unitName?: string;
  measurementUnit?: string;
  size?: string;
  packSize?: string;
  minBuyQty?: number;
  isSameDayDelivery?: boolean;
  maxBuyQty?: number;
}

function DeliveryIcon() {
  return <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/></svg>;
}

function CartIcon() {
  return <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.7 11.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6"/></svg>;
}

function LocationPinIcon({ className }: { className: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a8 8 0 0 0-8 8c0 6 8 12 8 12s8-6 8-12a8 8 0 0 0-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" /></svg>;
}

function ChevronDownIcon() {
  return <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
}

function TrustIcon({ kind }: { kind: "shield" | "clock" | "badge" | "leaf" }) {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "shield" && <><path d="M12 3 19 6v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/></>}
      {kind === "clock" && <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>}
      {kind === "badge" && <><path d="M3.9 12a4 4 0 0 1 2.3-3.6 4 4 0 0 1 5.8-3 4 4 0 0 1 5.8 3A4 4 0 0 1 20.1 12a4 4 0 0 1-2.3 3.6 4 4 0 0 1-5.8 3 4 4 0 0 1-5.8-3A4 4 0 0 1 3.9 12Z"/><path d="m9 12 2 2 4-4"/></>}
      {kind === "leaf" && <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.3 5-6"/></>}
    </svg>
  );
}

export default function StoreBanner() {
  const { callApi } = useApi();
  const router = useRouter();
  const { refreshTokens } = useRefreshToken();
  const productSwiper = useRef<SwiperInstance | null>(null);
  const [products, setProducts] = useState<BannerProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loadingCartProduct, setLoadingCartProduct] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [hasCheckedPin, setHasCheckedPin] = useState(false);
  const [deliveryAvailable, setDeliveryAvailable] = useState(false);
  const [checkingPin, setCheckingPin] = useState(false);
  const assetURL = process.env.NEXT_PUBLIC_ASSET_URL || "https://assets-uat.hubeco.market";

  useEffect(() => {
    let isMounted = true;

    async function loadVendorProducts() {
      try {
        const productListEndpoint = new URLSearchParams({
          vendorIdOrSlug: storeBannerVendorSlug,
          searchTerm: "",
          limit: "12",
          page: "1",
        });
        const response = await Webservices.callGetApiWithBase(
          storeBannerApiBaseUrl,
          `${getEndpoint.PRODUCTSLIST}?${productListEndpoint.toString()}`
        );
        if (isMounted) {
          setProducts(Array.isArray(response?.data?.data) ? response.data.data : []);
        }
      } catch {
        if (isMounted) {
          setProducts([]);
          setProductsError(true);
        }
      } finally {
        if (isMounted) setProductsLoading(false);
      }
    }

    void loadVendorProducts();
    return () => { isMounted = false; };
  }, []);

  async function checkPin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6}$/.test(pin)) return;

    setCheckingPin(true);
    setHasCheckedPin(false);
    setDeliveryAvailable(false);

    try {
      const response = (await callApi(`pincodeInfo/${pin}`, "GET")) as any;
      let locality = "";
      let level2 = "";
      let level3 = "";

      for (const component of response?.data?.[0]?.address_components || []) {
        const types = component.types || [];
        if (types.includes("locality")) locality = component.long_name;
        if (types.includes("administrative_area_level_2")) level2 = component.long_name;
        if (types.includes("administrative_area_level_3")) level3 = component.long_name;
      }

      // Same pincode lookup used on product details; this banner is for Pune delivery.
      const cityZones = ["Pune"];
      const available = [locality, level2, level3].some((area) => cityZones.includes(area));
      setDeliveryAvailable(available);
      setHasCheckedPin(true);
    } finally {
      setCheckingPin(false);
    }
  }

  async function addProductToCart(
    product: BannerProduct,
    quantity: number,
    productKey: string,
    retryAuth = true
  ) {
    const variantId = product.variantId;
    if (!variantId) {
      toast.error("This product is not available to add to cart.");
      return;
    }

    if (!getCookie("token")) {
      addToCartAsGuest(variantId, quantity, (message) => toast.success(message));
      return;
    }

    setLoadingCartProduct(productKey);
    try {
      const result = (await callApi(getEndpoint.ADDTOCART, "POST", {
        product: variantId,
        quantity,
      })) as any;

      if (result?.data == null) {
        const response = result?.errorData?.response;
        if (response?.status === 401) {
          if (retryAuth) {
            await refreshTokens();
            if (getCookie("token")) await addProductToCart(product, quantity, productKey, false);
          } else {
            toast.error("Please sign in again to add this product.");
          }
        } else if (response?.status === 400 && response?.data?.message === "Item out of stock") {
          toast.error("Out of Stock");
        } else if (response?.status === 404) {
          toast.error("Invalid Request");
        } else {
          toast.error(response?.data?.message || "Could not add this product to your cart.");
        }
        return;
      }

      setCookie("CartCount", result.data.items?.length ?? 0);
      toast.success("Product Added to Cart Successfully", {
        iconTheme: { primary: "#439787", secondary: "#FFFAEE" },
        duration: 3000,
      });
      router.refresh();
    } catch (error: any) {
      const response = error?.response;
      if (response?.status === 401) {
        if (retryAuth) {
          await refreshTokens();
          if (getCookie("token")) await addProductToCart(product, quantity, productKey, false);
        } else {
          toast.error("Please sign in again to add this product.");
        }
      } else if (response?.status === 400 && response?.data?.message === "Item out of stock") {
        toast.error("Out of Stock");
      } else if (response?.status === 404) {
        toast.error("Invalid Request");
      } else {
        toast.error(response?.data?.message || "Could not add this product to your cart.");
      }
    } finally {
      setLoadingCartProduct(null);
    }
  }

  function renderProductCard(product: BannerProduct, index: number) {
    const productKey = product.variantId || product.productId || product.slug || `product-${index}`;
    const name = product.fullName || product.productName || product.name || "Building material";
    // Same limits as product details: start at the vendor's minimum, never go below it or above the maximum.
    const minQuantity = Math.max(1, Number(product.minBuyQty) || 1);
    const maxQuantity = Math.max(minQuantity, Number(product.maxBuyQty) || 99);
    const quantity = quantities[productKey] ?? minQuantity;
    const price = product.discountedPrice ?? product.platformPrice ?? product.mrp;
    const unit = product.unitName || product.unit || product.measurementUnit;
    const description = product.description
      ?.replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;|&#160;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/\s+/g, " ")
      .trim();
    const image = product.image
      ? normalizePath(`${assetURL}/${product.image}`)
      : "/images/product-placeholder.webp";

    return (
      <article key={productKey} className="relative flex h-full min-w-0 flex-col overflow-visible rounded-[18px] border border-[#d5dcdb] bg-cream text-[#0c2a30] shadow-sm transition hover:-translate-y-[3px] hover:border-[#bb044480] hover:shadow-[0_16px_28px_-18px_rgba(12,42,48,0.35)]">
        {product.isSameDayDelivery && (
        <span className="absolute -left-[10px] top-4 z-10 flex min-h-[31px] items-center justify-center gap-[6px] rounded-t-[17px] bg-[#109989] px-3 py-2 text-center text-[12px] font-semibold leading-none text-white shadow-[0_3px_6px_rgba(12,42,48,0.2)] after:absolute after:bottom-0 after:right-0 after:top-0 after:w-[11px] after:bg-white after:[clip-path:polygon(100%_0,100%_100%,0_50%)] before:absolute before:left-0 before:top-full before:h-[10px] before:w-[10px] before:bg-[#07493f] before:[clip-path:polygon(0_0,100%_0,100%_100%)] min-[1101px]:text-[12.5px]">
          <DeliveryIcon /> Same-day delivery
        </span>
        )}
        <div className="relative aspect-[1/0.72] flex-none rounded-t-[17px] bg-cream min-[1101px]:aspect-[1/1.12]">
          <img src={image} alt={name} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/product-placeholder.webp"; }} className="absolute inset-[10px] h-[calc(100%-20px)] w-[calc(100%-20px)] object-contain" />
        </div>
        <div className="flex flex-1 flex-col px-3 pb-3 pt-2">
          <h3 className="line-clamp-2 min-h-[2.35rem] text-base font-bold leading-[1.25] tracking-[-0.01em] text-[#061a1f]">{name}</h3>
          {description && <p className="mt-0.5 line-clamp-1 text-xs text-[#5d7378]">{description}</p>}
          {(product.packSize || product.size) && <p className="mt-0.5 text-[11px] text-[#5d7378]">{product.packSize || product.size}</p>}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2.5">
            <p className="text-lg font-bold text-[#109989]">
              ₹ {price != null ? Number(price).toLocaleString("en-IN") : "—"}
              {unit && <small className="ml-1 text-[10px] font-normal text-[#5d7378]">/ {unit}</small>}
            </p>
            <div className="flex h-[26px] items-center overflow-hidden rounded-full border border-[#0c2a301f] text-sm font-semibold" aria-label={`Quantity for ${name}`}>
              <button
                className="h-full w-[22px] hover:bg-[#f4f7f6] disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= minQuantity}
                title={quantity <= minQuantity ? `Minimum purchase quantity is ${minQuantity}` : undefined}
                onClick={() => setQuantities((current) => ({ ...current, [productKey]: Math.max(minQuantity, quantity - 1) }))}
              >
                −
              </button>
              <span className="min-w-[18px] text-center">{quantity}</span>
              <button
                className="h-full w-[22px] hover:bg-[#f4f7f6] disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= maxQuantity}
                title={quantity >= maxQuantity ? `Maximum purchase quantity is ${maxQuantity}` : undefined}
                onClick={() => setQuantities((current) => ({ ...current, [productKey]: Math.min(maxQuantity, quantity + 1) }))}
              >
                +
              </button>
            </div>
          </div>
          <button
            className="mt-2 flex h-[32px] items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#109989] bg-cream px-3 text-[13.5px] font-semibold text-[#0b7a6d] transition hover:bg-[#109989] hover:text-white disabled:cursor-wait disabled:opacity-60"
            type="button"
            disabled={loadingCartProduct === productKey}
            onClick={() => void addProductToCart(product, quantity, productKey)}
          >
            <CartIcon />
            {loadingCartProduct === productKey ? "Adding…" : "Add to cart"}
          </button>
        </div>
      </article>
    );
  }

  return (
    <section aria-label="Same-day delivery in Pune" className="relative isolate overflow-hidden bg-[#bb0444] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:56px_56px]" />
      <div className="relative z-10 w-full px-5 py-[clamp(24px,3vw,48px)] max-[720px]:px-4 max-[720px]:pt-5 max-[720px]:pb-7 min-[1101px]:px-5 min-[1101px]:py-[clamp(14px,2.4vh,36px)] min-[1480px]:px-[calc(50vw_-_720px)]">
        <div className="grid items-center gap-5 max-[720px]:gap-6 min-[1101px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[1101px]:gap-[clamp(24px,2.4vw,44px)]">
          <div className="min-w-0 max-[1100px]:contents min-[1101px]:flex min-[1101px]:max-w-[640px] min-[1101px]:flex-col min-[1101px]:items-start min-[1101px]:justify-center min-[1101px]:gap-[14px]">
            <h1 className="order-2 max-w-[640px] text-balance text-[36px] font-semibold leading-[1.05] tracking-[-0.035em] min-[721px]:text-[40px] min-[1101px]:mt-5 min-[1101px]:mb-[14px] min-[1101px]:text-[clamp(36px,3.9vw,60px)]">
              Sustainable<br /><span className="min-[1101px]:whitespace-nowrap">Building Materials.</span><br /><span className="min-[1101px]:whitespace-nowrap text-[#8fe3d6]">Delivered Today.</span>
            </h1>
            <p className="order-3 max-w-[31em] text-base leading-[1.55] text-white/[0.88] min-[1101px]:text-[clamp(16px,1.15vw,18px)]">
              Source certified building materials from verified vendors in your city. Shop sustainable products online with same day delivery on selected products.
            </p>
            <div className="order-6 grid gap-3 min-[721px]:flex min-[721px]:flex-wrap min-[721px]:gap-3 min-[1101px]:mt-8">
              <Link href="/products?sameDayDelivery=true" className="group inline-flex h-[52px] items-center justify-center gap-[10px] rounded-full bg-[#109989] px-[26px] text-base font-semibold text-white transition hover:bg-[#0b7a6d] hover:-translate-y-px active:scale-[0.98]">
                Shop Same Day Delivery
                <svg className="h-[26px] w-[26px] shrink-0 rounded-full bg-white/20 p-[5px] transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <button type="button" onClick={() => window.dispatchEvent(new Event("hubeco:open-boq-modal"))} className="inline-flex h-[52px] items-center justify-center gap-[10px] rounded-full border-[1.5px] border-white bg-transparent px-[26px] text-base font-semibold text-white transition hover:bg-white hover:text-[#bb0444] active:scale-[0.98]">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6m-3 3 3-3 3 3"/></svg>
                Submit BOQ
              </button>
            </div>
            <ul className="order-8 mt-0 grid grid-cols-1 gap-x-7 gap-y-[14px] border-t border-white/30 pt-2 min-[1101px]:mt-9 min-[1281px]:grid-cols-[auto_auto] min-[1281px]:justify-between">
              {([
                ["shield", "Sourced from multiple vendors"],
                ["clock", "Same-day delivery"],
                ["badge", "Genuine and certified"],
                ["leaf", "Lower carbon footprint"],
              ] as const).map(([kind, label]) => (
                <li key={kind} className="flex min-h-10 items-center gap-3 whitespace-nowrap text-[15px] font-medium">
                  <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full bg-white text-[#bb0444]"><TrustIcon kind={kind} /></span>{label}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 max-[1100px]:order-7 rounded-[22px] border border-[#0c2a301f] bg-cream p-[14px] text-[#0c2a30] shadow-[0_1px_2px_rgba(12,42,48,0.05),0_24px_48px_-24px_rgba(12,42,48,0.18)] min-[721px]:rounded-[26px] min-[1101px]:p-[clamp(14px,1.4vw,22px)]">
            <div className="flex flex-col gap-[6px] min-[721px]:flex-row min-[721px]:items-center min-[721px]:justify-between min-[721px]:gap-3">
              <div className="flex h-11 w-full min-w-[200px] items-center justify-between rounded-full bg-[#bb0444] px-5 text-[15px] font-semibold text-white min-[721px]:w-auto">
                <span className="flex items-center gap-3"><LocationPinIcon className="h-[18px] w-[18px]" />Pune</span>
                {/* Hidden for now: no other cities to pick yet */}
                {/* <ChevronDownIcon /> */}
              </div>
              <form className="flex min-h-[38px] min-w-0 items-center gap-1 rounded-full border border-[#0c2a301f] bg-[#fffef8] p-[3px] transition-[box-shadow,border-color] focus-within:border-[#bb0444] focus-within:shadow-[0_0_0_3px_rgba(187,4,68,0.14)] min-[721px]:ml-auto min-[721px]:w-full min-[721px]:max-w-[300px]" onSubmit={checkPin}>
                <label htmlFor="store-banner-pin" className="sr-only">Enter PIN code to check delivery</label>
                <LocationPinIcon className="ml-3 h-4 w-4 shrink-0 text-[#109989]" />
                <input id="store-banner-pin" inputMode="numeric" maxLength={6} value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, "").slice(0, 6)); setHasCheckedPin(false); }} placeholder="Enter PIN code" autoComplete="postal-code" className="h-[30px] min-w-0 flex-1 bg-transparent px-2 py-0 text-[13px] outline-none placeholder:text-[#718287]" />
                <button type="submit" disabled={pin.length !== 6 || checkingPin} className="h-[30px] shrink-0 rounded-full bg-[#bb0444] px-[14px] py-0 text-[13px] font-semibold text-white transition-colors hover:bg-[#9a0337] disabled:opacity-60">{checkingPin ? "Checking…" : "Check delivery"}</button>
              </form>
            </div>
            {hasCheckedPin && <p className={`mb-3 text-right text-xs font-semibold ${deliveryAvailable ? "text-[#087f72]" : "text-[#bb0444]"}`} role="status">{deliveryAvailable ? "Delivery is available in your area." : "Delivery is not available in your area."}</p>}

            {productsLoading ? (
              <div className="grid min-h-[240px] place-items-center rounded-2xl border border-[#dfe4e4] text-sm text-[#688087] sm:min-h-[360px]">Loading products…</div>
            ) : products.length > 0 ? (
              <div className="min-w-0 overflow-hidden">
                <Swiper
                  modules={[Autoplay, Grid]}
                  onSwiper={(swiper) => { productSwiper.current = swiper; }}
                  slidesPerView={2}
                  slidesPerGroup={1}
                  grid={{ rows: 2, fill: "row" }}
                  spaceBetween={10}
                  loop={products.length > 4 && products.length % 2 === 0}
                  speed={800}
                  autoplay={products.length > 4 && products.length % 2 === 0 ? { delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true } : false}
                  breakpoints={{
                    640: { slidesPerView: 2, grid: { rows: 2 }, spaceBetween: 10 },
                    721: { slidesPerView: 4, grid: { rows: 1 }, spaceBetween: 10 },
                  }}
                  // Left padding = the badge's -10px overhang, so the first visible card's ribbon isn't clipped; py keeps the hover lift visible.
                  className="!overflow-visible sm:!overflow-hidden !pl-[10px] !py-2"
                >
                  {products.map((product, index) => (
                    <SwiperSlide key={product.variantId || product.productId || product.slug || index} className="!h-auto">
                      {renderProductCard(product, index)}
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            ) : (
              <div className="grid min-h-[240px] place-items-center rounded-2xl border border-[#dfe4e4] px-4 text-center text-sm text-[#688087] sm:min-h-[360px]">{productsError ? "Could not load products right now." : "No products available right now."}</div>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 bg-[#fffef8] text-[#102d32]">
        <div className="mx-auto grid max-w-[1440px] gap-5 px-4 py-6 sm:px-6 min-[1101px]:grid-cols-[1.25fr_1fr_2fr] min-[1101px]:items-center min-[1101px]:gap-8 min-[1101px]:px-5 min-[1101px]:py-[22px]">
          <div className="flex items-center justify-between gap-4 border-b border-[#dfe4e4] pb-4 min-[1101px]:border-b-0 min-[1101px]:border-r min-[1101px]:pb-0 min-[1101px]:pr-7">
            <h2 className="max-w-44 text-base font-bold leading-tight sm:text-lg">Certified products aligned with</h2>
            <div className="flex items-center gap-3 text-center text-[10px] font-semibold sm:gap-5">
              {["GreenPro", "GRIHA", "EPD"].map((name) => <span key={name} className="flex h-12 min-w-14 items-center justify-center border-l border-[#dfe4e4] px-2 sm:min-w-16">{name}</span>)}
            </div>
          </div>
          <h2 className="text-base font-bold leading-tight sm:text-lg min-[1101px]:max-w-40 min-[1101px]:py-3 min-[1101px]:pl-3">Trusted brands on Hubeco</h2>
          <div className="grid grid-cols-2 items-center gap-3 text-center text-sm font-bold italic text-[#87999c] sm:grid-cols-4 sm:text-base lg:grid-cols-4 lg:text-lg">
            {["Saint-Gobain", "ULTRATECH", "Gyproc", "Dalmia"].map((name) => <span key={name} className="whitespace-nowrap">{name}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
