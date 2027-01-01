"use client";

import Link from "next/link";
import { useEffect, type FormEvent, useState } from "react";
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
import { Autoplay } from "swiper/modules";
import "swiper/css";

const TRUSTED_BRANDS = [
  "Saint-Gobain",
  "Gyproc",
  "Wricks",
  "Banko Bio",
  "Pen Foundation",
  "PET Acoustic Panels",
  "Bitumen Nylon Carpet tiles",
  "Gypsum Plaster",
  "Citadel",
  "Saicrete",
  "Biltech",
  "Zerodor",
  "Hey Concrete",
  "Simero",
  "Hansgrohe",
  "Nanospan",
  "Geberit",
  "Jalsevak",
  "Indowud",
  "Trigger Pipes",
  "Meghalite",
  "Visaka",
  "Oxymax",
  "Zydex",
  "Agrocrete",
  "Taps",
  "Radha TMT",
  "SBF Rapid",
  "Magnus",
  "Saltech",
  "Summer Seal",
  "Ecotherm",
  "Murfor Compact",
  "Polyglaze",
  "Recycle Sand",
  "Hybrid Thermal Panels"
];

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
  certificate?: {
    organization?: {
      logo?: string;
      authorityName?: string;
    };
    certificateImg?: string;
  };
}

function DeliveryIcon() {
  return <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="18" cy="19" r="1.5" /></svg>;
}

function CartIcon() {
  return <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.7 11.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6" /></svg>;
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
      {kind === "shield" && <><path d="M12 3 19 6v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>}
      {kind === "clock" && <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>}
      {kind === "badge" && <><path d="M3.9 12a4 4 0 0 1 2.3-3.6 4 4 0 0 1 5.8-3 4 4 0 0 1 5.8 3A4 4 0 0 1 20.1 12a4 4 0 0 1-2.3 3.6 4 4 0 0 1-5.8 3 4 4 0 0 1-5.8-3A4 4 0 0 1 3.9 12Z" /><path d="m9 12 2 2 4-4" /></>}
      {kind === "leaf" && <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" /><path d="M2 21c0-3 1.9-5.3 5-6" /></>}
    </svg>
  );
}

export default function StoreBanner() {
  const { callApi } = useApi();
  const router = useRouter();
  const { refreshTokens } = useRefreshToken();
  const [isMobileViewport, setIsMobileViewport] = useState(true);
  const [products, setProducts] = useState<BannerProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loadingCartProduct, setLoadingCartProduct] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [hasCheckedPin, setHasCheckedPin] = useState(false);
  const [deliveryAvailable, setDeliveryAvailable] = useState(false);
  const [checkingPin, setCheckingPin] = useState(false);
  const assetURL = process.env.NEXT_PUBLIC_ASSET_URL;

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
          const allProducts: BannerProduct[] = Array.isArray(response?.data?.data) ? response.data.data : [];
          const sameDayProducts = allProducts.filter((product) => product.isSameDayDelivery === true);

          const certCacheKey = "hubeco_banner_certs_v1";
          let cachedCerts: Record<string, BannerProduct["certificate"]> = {};
          try {
            const raw = sessionStorage.getItem(certCacheKey);
            if (raw) cachedCerts = JSON.parse(raw) || {};
          } catch {
            // ignore storage errors
          }

          const hydratedProducts = sameDayProducts.map((product) =>
            !product.certificate?.organization?.logo && product.slug && cachedCerts[product.slug]
              ? { ...product, certificate: cachedCerts[product.slug] }
              : product
          );

          setProducts(hydratedProducts);
          setProductsLoading(false);

          const productsNeedingCert = hydratedProducts.filter(
            (product) => product.slug && !product.certificate?.organization?.logo
          );
          for (const product of productsNeedingCert) {
            const slug = product.slug;
            if (!slug) continue;
            void Webservices.callGetApiWithBase(
              storeBannerApiBaseUrl,
              `${getEndpoint.GETPRODUCTWITHSLUG}/${slug}`
            )
              .then((res) => {
                if (!isMounted) return;
                const cert = res?.data?.product?.certificate;
                if (!cert) return;
                cachedCerts[slug] = cert;
                try {
                  sessionStorage.setItem(certCacheKey, JSON.stringify(cachedCerts));
                } catch {
                  // ignore storage errors
                }
                setProducts((prev) =>
                  prev.map((item) =>
                    item.slug === slug ? { ...item, certificate: cert } : item
                  )
                );
              })
              .catch(() => {
                // ignore per-product cert lookup failures
              });
          }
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

  useEffect(() => {
    const viewport = window.matchMedia("(max-width: 720px)");
    const updateViewport = () => setIsMobileViewport(viewport.matches);

    updateViewport();
    viewport.addEventListener("change", updateViewport);
    return () => viewport.removeEventListener("change", updateViewport);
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
      addToCartAsGuest(variantId, quantity);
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

  // Desktop: 2 or 3 products widen to fill the row instead of leaving empty slots.
  // Image boxes get wider ratios so the cards stay the same height as the 4-card row.
  const desktopCols = Math.min(4, Math.max(2, products.length));
  const IMAGE_RATIO_BY_COLS: Record<number, string> = {
    2: "min-[721px]:aspect-[2/1] min-[1101px]:aspect-[5/3]",
    3: "min-[721px]:aspect-[4/3] min-[1101px]:aspect-[10/9]",
    4: "min-[721px]:aspect-[1/1] min-[1101px]:aspect-[1/1.2]",
  };

  function renderProductCard(product: BannerProduct, index: number, cols = 4) {
    const productKey = product.variantId || product.productId || product.slug || `product-${index}`;
    const name = product.fullName || product.productName || product.name || "Building material";
    // Same limits as product details: start at the vendor's minimum, never go below it or above the maximum.
    const minQuantity = Math.max(1, Number(product.minBuyQty) || 1);
    const maxQuantity = Math.max(minQuantity, Number(product.maxBuyQty) || 99);
    const quantity = quantities[productKey] ?? minQuantity;
    // platformPrice is what the buyer pays; discountedPrice is the vendor's own price
    const price = product.platformPrice ?? product.discountedPrice ?? product.mrp;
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
    const certOrg = product.certificate?.organization;
    const certLogo = certOrg?.logo;
    const certLogoSrc =
      certLogo && certOrg?.authorityName !== "Others"
        ? certLogo.startsWith("http")
          ? certLogo
          : normalizePath(`${assetURL}/${certLogo}`)
        : null;

    return (
      <article key={productKey} role={product.slug ? "link" : undefined} tabIndex={product.slug ? 0 : undefined} onClick={(event) => { if (!(event.target as HTMLElement).closest("button, [data-no-nav]") && product.slug) router.push(`/${product.slug}`); }} onKeyDown={(event) => { if (event.target === event.currentTarget && event.key === "Enter" && product.slug) router.push(`/${product.slug}`); }} className="relative flex h-full min-w-0 flex-col cursor-pointer overflow-visible rounded-[12px] border border-[#d5dcdb] bg-cream text-[#0c2a30] shadow-sm transition hover:-translate-y-[3px] hover:border-[#bb044480] hover:shadow-[0_16px_28px_-18px_rgba(12,42,48,0.35)] min-[721px]:rounded-[18px]">
        {product.isSameDayDelivery && (
          <span className="absolute -left-[8px] top-[10px] z-10 flex items-center justify-center gap-[5px] whitespace-nowrap rounded-none bg-[#109989] py-[5px] pl-[10px] pr-[18px] text-[9px] font-semibold leading-none text-white shadow-[0_2px_4px_rgba(12,42,48,0.18)] after:absolute after:bottom-0 after:right-0 after:top-0 after:w-[9px] after:bg-cream after:[clip-path:polygon(100%_0,100%_100%,0_50%)] before:absolute before:left-0 before:top-full before:h-[8px] before:w-[8px] before:bg-[#07493f] before:[clip-path:polygon(0_0,100%_0,100%_100%)] min-[721px]:text-[11px]">
            <DeliveryIcon /> Same-day delivery
          </span>
        )}
        <div className={`relative aspect-[1/0.95] flex-none rounded-t-[12px] bg-cream min-[721px]:rounded-t-[17px] ${IMAGE_RATIO_BY_COLS[cols]}`}>
          <img src={image} alt={name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/product-placeholder.webp"; }} className="absolute inset-x-[8px] top-[34px] bottom-[34px] h-[calc(100%-68px)] w-[calc(100%-16px)] object-contain min-[721px]:bottom-[44px] min-[721px]:h-[calc(100%-78px)]" />
          {certLogoSrc && (
            <span className="absolute bottom-[6px] right-[8px] z-10 flex h-[28px] items-center justify-center rounded-full bg-white px-[6px] py-[3px] shadow-[0_1px_4px_rgba(12,42,48,0.12)] min-[721px]:right-[10px] min-[721px]:h-[38px] min-[721px]:px-[8px] min-[721px]:py-[4px]">
              <img
                src={certLogoSrc}
                alt={certOrg?.authorityName || "Certification"}
                onError={(event) => {
                  const parent = event.currentTarget.parentElement;
                  if (parent) parent.style.display = "none";
                }}
                className="h-[22px] w-auto max-w-[52px] object-contain min-[721px]:h-[30px] min-[721px]:max-w-[72px]"
              />
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col px-2 pb-2 pt-1 min-[721px]:px-3 min-[721px]:pb-3 min-[721px]:pt-2">
          <h3 className="line-clamp-2 min-h-[1.75rem] text-[11px] font-medium leading-[1.25] tracking-[-0.01em] text-[#061a1f] min-[721px]:min-h-[2.1rem] min-[721px]:text-[13.5px] min-[721px]:leading-[1.25]">{name}</h3>
          {/* {description && <p className="mt-0.5 line-clamp-1 text-[9px] text-[#5d7378] min-[721px]:text-xs">{description}</p>} */}
          {(product.packSize || product.size) && <p className="mt-0.5 text-[9px] text-[#5d7378] min-[721px]:text-[11px]">{product.packSize || product.size}</p>}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-1 pt-1.5 min-[721px]:gap-2 min-[721px]:pt-2.5">
            <p className="text-sm font-bold text-[#109989] min-[721px]:text-lg">
             <span> ₹ </span> {price != null ? Number(price).toLocaleString("en-IN") : "—"} 
              {unit && <small className="ml-1 text-[10px] font-normal text-[#5d7378]">/ {unit}</small>}
            </p>
            <div data-no-nav className="flex h-[22px] items-center overflow-hidden rounded-full border border-[#0c2a301f] text-[11px] font-semibold min-[721px]:h-[26px] min-[721px]:text-sm" aria-label={`Quantity for ${name}`}>
              <button
                className="h-full w-[18px] hover:bg-[#f4f7f6] disabled:cursor-not-allowed disabled:opacity-40 min-[721px]:w-[22px]"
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
                className="h-full w-[18px] hover:bg-[#f4f7f6] disabled:cursor-not-allowed disabled:opacity-40 min-[721px]:w-[22px]"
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
            className="mt-1.5 flex h-[25px] items-center justify-center gap-1 rounded-[8px] border-[1.5px] border-[#109989] bg-cream px-2 text-[10px] font-semibold text-[#0b7a6d] transition hover:bg-[#109989] hover:text-white disabled:cursor-wait disabled:opacity-60 min-[721px]:mt-2 min-[721px]:h-[32px] min-[721px]:gap-2 min-[721px]:rounded-[10px] min-[721px]:px-3 min-[721px]:text-[13.5px]"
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
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-5 pb-7 min-[721px]:px-6 min-[721px]:py-[clamp(24px,3vw,48px)] min-[1101px]:px-12 min-[1101px]:py-[clamp(14px,2.4vh,36px)] lg:px-[100px]">
        <div className="grid items-center gap-5 max-[720px]:gap-6 min-[1101px]:grid-cols-[minmax(0,4.6fr)_minmax(0,7.4fr)] min-[1101px]:gap-[clamp(24px,2.4vw,44px)]">
          <div className="min-w-0 max-[1100px]:contents min-[1101px]:flex min-[1101px]:max-w-[640px] min-[1101px]:flex-col min-[1101px]:items-start min-[1101px]:justify-center min-[1101px]:gap-[14px]">
            <h1 className="order-2 max-w-[640px] text-balance text-[clamp(30px,8.8vw,46px)] font-semibold leading-[1.08] tracking-[-0.035em] min-[721px]:max-[1100px]:max-w-none min-[721px]:max-[1100px]:whitespace-nowrap min-[721px]:max-[1100px]:text-[clamp(28px,4vw,44px)] min-[1101px]:mt-5 min-[1101px]:mb-[14px] min-[1101px]:leading-[1.05] min-[1101px]:text-[clamp(34px,3.4vw,52px)]">
              Sustainable <br className="min-[721px]:max-[1100px]:hidden" /><span className="min-[1101px]:whitespace-nowrap">Building Materials.</span> <br className="min-[721px]:max-[1100px]:hidden" /><span className="min-[1101px]:whitespace-nowrap text-[#8fe3d6]">Delivered Today.</span>
            </h1>
            <p className="order-3 max-w-[31em] max-[720px]:max-w-none max-[720px]:text-left max-[720px]:text-[clamp(14px,3.85vw,17px)] max-[720px]:leading-[1.45] text-white/[0.88] min-[721px]:max-[1100px]:max-w-none min-[721px]:text-base min-[721px]:leading-[1.55] min-[1101px]:text-[clamp(15px,1.1vw,17px)]">
              Source certified building materials <br className="hidden max-[720px]:block" />from verified vendors in your city. Shop <br className="hidden max-[720px]:block" />sustainable products online with same <br className="hidden max-[720px]:block" />day delivery on selected products.
            </p>
            <div className="order-6 grid grid-cols-2 gap-2 min-[721px]:flex min-[721px]:flex-wrap min-[721px]:gap-3 min-[1101px]:mt-[26px] min-[1101px]:flex-nowrap">
              <Link href="/products?sameDayDelivery=true" className="group inline-flex h-[38px] items-center justify-center gap-[10px] whitespace-nowrap rounded-full bg-[#109989] px-2 text-[clamp(10.5px,2.9vw,12px)] font-semibold text-white transition hover:bg-[#0b7a6d] hover:-translate-y-px active:scale-[0.98] min-[721px]:h-[52px] min-[721px]:px-[26px] min-[721px]:text-base min-[1101px]:h-[46px] min-[1101px]:gap-2 min-[1101px]:px-[18px] min-[1101px]:text-[14px]">
                Shop Same Day Delivery
                <svg className="h-[20px] w-[20px] shrink-0 rounded-full bg-white/20 p-[4px] transition-transform group-hover:translate-x-1 max-[720px]:hidden min-[721px]:h-[26px] min-[721px]:w-[26px] min-[1101px]:h-[22px] min-[1101px]:w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <button type="button" onClick={() => window.dispatchEvent(new Event("hubeco:open-boq-modal"))} className="inline-flex h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] border-white bg-transparent px-2 text-[clamp(10.5px,2.9vw,12px)] font-semibold text-white transition hover:bg-white hover:text-[#bb0444] active:scale-[0.98] min-[721px]:h-[52px] min-[721px]:gap-[10px] min-[721px]:px-[26px] min-[721px]:text-base min-[1101px]:h-[46px] min-[1101px]:gap-2 min-[1101px]:px-[18px] min-[1101px]:text-[14px]">
                <svg className="h-3.5 w-3.5 shrink-0 min-[721px]:h-5 min-[721px]:w-5 min-[1101px]:h-[18px] min-[1101px]:w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M12 18v-6m-3 3 3-3 3 3" /></svg>
                Submit BOQ
              </button>
            </div>
            <ul className="order-8 mt-0 grid w-full grid-cols-1 gap-x-5 gap-y-[14px] border-t border-white/[0.28] pt-6 max-[720px]:hidden min-[721px]:max-[1100px]:grid-cols-2 min-[1101px]:mt-8 min-[1281px]:grid-cols-[auto_auto] min-[1281px]:justify-between">
              {([
                ["shield", "Sourced from multiple vendors"],
                ["clock", "Same-day delivery"],
                ["badge", "Genuine and certified"],
                ["leaf", "Lower carbon footprint"],
              ] as const).map(([kind, label]) => (
                <li key={kind} className="flex min-h-9 items-center gap-[10px] whitespace-nowrap text-[14px] font-medium">
                  <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-white text-[#bb0444]"><TrustIcon kind={kind} /></span>{label}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 max-[1100px]:order-7 rounded-[22px] border border-[#0c2a301f] bg-cream p-[14px] text-[#0c2a30] shadow-[0_1px_2px_rgba(12,42,48,0.05),0_24px_48px_-24px_rgba(12,42,48,0.18)] min-[721px]:rounded-[26px] min-[1101px]:p-[clamp(14px,1.4vw,22px)]">
            <div className="mb-2.5 flex flex-row items-center justify-between gap-2 min-[721px]:mb-0 min-[721px]:gap-3">
              <div className="flex h-9 w-[38%] min-w-[108px] shrink-0 items-center justify-between rounded-full bg-[#bb0444] px-4 text-[13px] font-semibold text-white min-[721px]:h-11 min-[721px]:w-auto min-[721px]:min-w-[200px] min-[721px]:px-5 min-[721px]:text-[15px]">
                <span className="flex items-center gap-1.5 min-[721px]:gap-3"><LocationPinIcon className="h-4 w-4 min-[721px]:h-[18px] min-[721px]:w-[18px]" />Pune</span>
                {/* Hidden for now: no other cities to pick yet */}
                {/* <ChevronDownIcon /> */}
              </div>
              <form className="flex min-h-[36px] min-w-0 flex-1 items-center gap-1 rounded-full border border-[#0c2a301f] bg-[#fffef8] p-[3px] transition-[box-shadow,border-color] focus-within:border-[#bb0444] focus-within:shadow-[0_0_0_3px_rgba(187,4,68,0.14)] min-[721px]:ml-auto min-[721px]:min-h-[38px] min-[721px]:w-full min-[721px]:max-w-[300px]" onSubmit={checkPin}>
                <label htmlFor="store-banner-pin" className="sr-only">Enter PIN code to check delivery</label>
                <LocationPinIcon className="ml-3 hidden h-4 w-4 shrink-0 text-[#109989] min-[721px]:block" />
                <input id="store-banner-pin" inputMode="numeric" maxLength={6} value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, "").slice(0, 6)); setHasCheckedPin(false); }} placeholder="Enter PIN code" autoComplete="postal-code" className="h-[30px] min-w-0 flex-1 bg-transparent pl-3 pr-1 py-0 text-[12px] outline-none placeholder:text-[#718287] min-[721px]:px-2 min-[721px]:text-[13px]" />
                <button type="submit" disabled={pin.length !== 6 || checkingPin} className="h-[30px] shrink-0 rounded-full bg-[#bb0444] px-3 py-0 text-[12px] font-semibold text-white transition-colors hover:bg-[#9a0337] disabled:opacity-60 min-[721px]:px-[14px] min-[721px]:text-[13px]">{checkingPin ? "Checking…" : <><span className="min-[721px]:hidden">Check</span><span className="hidden min-[721px]:inline">Check delivery</span></>}</button>
              </form>
            </div>
            {hasCheckedPin && <p className={`mb-3 text-right text-xs font-semibold ${deliveryAvailable ? "text-[#087f72]" : "text-[#bb0444]"}`} role="status">{deliveryAvailable ? "Delivery is available in your area." : "Delivery is not available in your area."}</p>}

            {productsLoading ? (
              <div
                aria-label="Loading products"
                className="grid grid-cols-2 gap-x-2 gap-y-3 min-[721px]:grid-cols-4 min-[721px]:gap-[10px] min-[721px]:py-2"
              >
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className={`flex flex-col overflow-hidden rounded-[12px] border border-[#d5dcdb] bg-cream shadow-sm min-[721px]:rounded-[18px] ${index >= 2 ? "max-[720px]:hidden" : ""}`}
                  >
                    <div className="aspect-[1/0.95] w-full animate-pulse bg-[#e6eceb] min-[721px]:aspect-[1/0.72] min-[1101px]:aspect-[1/1.12]" />
                    <div className="flex flex-1 flex-col gap-1.5 px-2 pb-2 pt-2 min-[721px]:gap-2 min-[721px]:px-3 min-[721px]:pb-3 min-[721px]:pt-2.5">
                      <div className="h-3.5 w-4/5 animate-pulse rounded bg-[#e6eceb] min-[721px]:h-4" />
                      <div className="h-3.5 w-3/5 animate-pulse rounded bg-[#e6eceb] min-[721px]:h-4" />
                      <div className="h-2.5 w-2/3 animate-pulse rounded bg-[#e6eceb] min-[721px]:h-3" />
                      <div className="mt-auto flex items-center justify-between gap-2 pt-1.5 min-[721px]:pt-2.5">
                        <div className="h-4 w-14 animate-pulse rounded bg-[#e6eceb] min-[721px]:h-5" />
                        <div className="h-[26px] w-16 animate-pulse rounded-full bg-[#e6eceb] min-[721px]:h-[34px] min-[721px]:w-20" />
                      </div>
                      <div className="mt-1 h-[25px] w-full animate-pulse rounded-[8px] bg-[#e6eceb] min-[721px]:mt-1.5 min-[721px]:h-[32px] min-[721px]:rounded-[10px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              isMobileViewport ? (
                <div className="min-w-0 overflow-hidden">
                  <Swiper
                    key="mobile-swiper"
                    modules={[Autoplay]}
                    slidesPerView={2}
                    slidesPerGroup={1}
                    spaceBetween={8}
                    speed={800}
                    loop={products.length > 2}
                    autoplay={products.length > 2 ? { delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true } : false}
                    className="!overflow-visible !pl-[8px] !py-1"
                  >
                    {(products.length > 2 && products.length < 4 ? [...products, ...products] : products).map((product, index) => (
                      <SwiperSlide key={`${product.variantId || product.productId || product.slug || "product"}-m-${index}`}>
                        {renderProductCard(product, index)}
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
              ) : (
                <div className="min-w-0 overflow-hidden">
                  <Swiper
                    key="desktop-swiper"
                    modules={[Autoplay]}
                    slidesPerView={desktopCols}
                    slidesPerGroup={1}
                    spaceBetween={10}
                    speed={800}
                    loop={products.length > 4}
                    autoplay={products.length > 4 ? { delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true } : false}
                    className="!overflow-visible !pl-[10px] !py-2"
                  >
                    {(products.length > 4 && products.length < 8 ? [...products, ...products, ...products] : products).map((product, index) => (
                      <SwiperSlide key={`${product.variantId || product.productId || product.slug || "product"}-${index}`}>
                        {renderProductCard(product, index, desktopCols)}
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
              )
            ) : (
              <div className="grid min-h-[240px] place-items-center rounded-2xl border border-[#dfe4e4] px-4 text-center text-sm text-[#688087] sm:min-h-[360px]">{productsError ? "Could not load products right now." : "No products available right now."}</div>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 bg-[#fffef8] text-[#102d32]">
        <div className="mx-auto grid max-w-[1440px] gap-5 px-4 py-6 sm:px-6 min-[1101px]:grid-cols-[auto_auto_1fr] min-[1101px]:items-center min-[1101px]:gap-8 min-[1101px]:px-12 min-[1101px]:py-[clamp(12px,2vh,22px)] lg:px-[100px]">
          <div className="flex min-w-0 flex-col gap-3 border-b border-[#dfe4e4] pb-4 min-[721px]:flex-row min-[721px]:items-center min-[721px]:gap-6 min-[1101px]:justify-between min-[1101px]:gap-4 min-[1101px]:border-b-0 min-[1101px]:border-r min-[1101px]:pb-0 min-[1101px]:pr-7">
            <h2 className="shrink-0 text-base font-bold leading-tight sm:text-lg min-[1101px]:max-w-44">Certified products aligned with</h2>
            <div className="grid grid-cols-3 items-stretch text-center text-[10px] font-semibold min-[721px]:flex-1 min-[1101px]:flex min-[1101px]:flex-none min-[1101px]:items-center min-[1101px]:gap-3">
              {[
                { name: "GreenPro", src: "/images/home/hero/greenpro.png", showLabel: true },
                { name: "GRIHA", src: "/images/home/hero/griha.png", showLabel: true },
                { name: "EPD", src: "/images/home/hero/epd.png", showLabel: false },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col items-center justify-center gap-1 border-l border-[#dfe4e4] px-2 first:border-l-0 min-[721px]:min-w-16 min-[721px]:px-3 min-[1101px]:px-2 min-[1101px]:first:border-l"
                >
                  <img
                    src={item.src}
                    alt={item.name}
                    className="h-9 w-auto max-w-24 object-contain sm:h-10"
                  />
                  {item.showLabel && (
                    <span className="text-[10px] font-semibold leading-tight text-[#102d32]">
                      {item.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-3 min-[721px]:flex-row min-[721px]:items-center min-[721px]:gap-6 min-[1101px]:contents">
            <h2 className="shrink-0 text-base font-bold leading-tight sm:text-lg min-[1101px]:max-w-40 min-[1101px]:py-3 min-[1101px]:pl-3">Trusted brands on Hubeco</h2>
            <div className="w-full min-w-0 flex-1 overflow-hidden font-[family-name:var(--poppins)] text-sm font-bold italic text-[#87999c] min-[721px]:text-base min-[1101px]:text-lg">
              <div className="logo-marquee flex w-max items-center hover:[animation-play-state:paused]">
                {[...TRUSTED_BRANDS, ...TRUSTED_BRANDS].map((name, index) => (
                  <span key={`${name}-${index}`} className="shrink-0 whitespace-nowrap px-2">
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
