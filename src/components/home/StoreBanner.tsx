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
import { Autoplay } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import styles from "./StoreBanner.module.css";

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
  maxBuyQty?: number;
}

function DeliveryTruck() {
  return (
    <svg className={styles.truck} viewBox="0 0 220 110" aria-hidden="true">
      <path className={styles.speedLines} d="M4 30h22M0 44h26M8 58h18" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <rect x="30" y="12" width="124" height="66" rx="7" fill="#f5f8f8" />
      <path d="M52 12v66M78 12v66M104 12v66M130 12v66M30 54h124" stroke="#b9c3c6" />
      <path d="M30 54h124v8H30z" fill="#109989" /><path d="M30 62h124v3H30z" fill="#bb0444" />
      <path d="M156 28h28c5 0 9 2.6 11.4 6.8L207 54c1.4 2.4 2 4 2 6.8V78h-53z" fill="#109989" />
      <path d="M163 34h20c3 0 5.2 1.4 6.6 3.8L199 53h-36z" fill="#bce5e7" />
      <rect x="30" y="78" width="179" height="9" rx="3" fill="#293236" />
      <g className={styles.wheel}><circle cx="62" cy="86" r="14" fill="#141a1c" /><circle cx="62" cy="86" r="7.5" fill="#c5cdd0" /><path d="M62 79v14M55 86h14" stroke="#6c777b" strokeWidth="2" /></g>
      <g className={styles.wheel}><circle cx="176" cy="86" r="14" fill="#141a1c" /><circle cx="176" cy="86" r="7.5" fill="#c5cdd0" /><path d="M176 79v14M169 86h14" stroke="#6c777b" strokeWidth="2" /></g>
    </svg>
  );
}

function DeliveryIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/></svg>;
}

function CartIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.7 11.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6"/></svg>;
}

function TrustIcon({ kind }: { kind: "shield" | "clock" | "badge" | "leaf" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      addToCartAsGuest(variantId, quantity, router, (message) => toast(message));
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
    const minQuantity = 1;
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
      <article className={styles.card} key={productKey}>
        <span className={styles.ribbon}><DeliveryIcon />Same-Day Delivery</span>
        <div className={styles.productImage}><img src={image} alt={name} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/product-placeholder.webp"; }} /></div>
        <h3>{name}</h3>
        {description && <p className={styles.description}>{description}</p>}
        {price != null && <p className={styles.price}>₹ {Number(price).toLocaleString("en-IN")} {unit && <small>/ {unit}</small>}</p>}
        {(product.packSize || product.size) && <p className={styles.size}>{product.packSize || product.size}</p>}
        <div className={styles.buy}>
          <div className={styles.quantity} aria-label={`Quantity for ${name}`}>
            <button type="button" aria-label="Decrease quantity" onClick={() => setQuantities((current) => ({ ...current, [productKey]: Math.max(minQuantity, quantity - 1) }))}>−</button>
            <span>{quantity}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQuantities((current) => ({ ...current, [productKey]: Math.min(maxQuantity, quantity + 1) }))}>+</button>
          </div>
          <button className={styles.addButton} type="button" disabled={loadingCartProduct === productKey} onClick={() => void addProductToCart(product, quantity, productKey)}><CartIcon />{loadingCartProduct === productKey ? "Adding…" : "Add to Cart"}</button>
        </div>
      </article>
    );
  }

  return (
    <section className={styles.section} aria-label="Same-day delivery in Pune">
      <div className={styles.poster}>
        <div className={styles.promo}>
          <DeliveryTruck />
          <span className={styles.badge}><span className={styles.clock}>◷</span>Same-Day Delivery</span>
          <svg className={styles.route} viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M2 28 C70 8 140 38 210 22 S280 10 298 16" fill="none" stroke="white" strokeWidth="3" strokeDasharray="7 9" strokeLinecap="round" /></svg>
          <span className={styles.city}>
            <span className={styles.map} aria-hidden="true">
              <svg viewBox="0 0 48 48">
                <rect width="48" height="48" fill="#e9f3f1" />
                <path d="M-2 30 C10 24 18 36 30 28 S44 22 52 26" stroke="#9fd3e6" strokeWidth="6" fill="none" />
                <path d="M0 12h48M0 40h48M14 0v48M34 0v48" stroke="#fff" strokeWidth="2.5" />
                <path d="M4 4 44 44" stroke="#f4d58a" strokeWidth="2.5" />
              </svg>
              <b><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a8 8 0 0 0-8 8c0 6 8 12 8 12s8-6 8-12a8 8 0 0 0-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" /></svg></b>
            </span>
            Pune
          </span>
        </div>

        <div className={styles.copy}>
          <h2>Building<br />materials.<span>Delivered today.</span></h2>
          <svg className={styles.underline} viewBox="0 0 310 22" aria-hidden="true"><path d="M2 16 C70 6 190 5 308 8 C190 11 80 12 6 20 C2 19 0 18 2 16Z" fill="#5fe0cf" /></svg>
        </div>

        <ul className={styles.trust}>
          <li><span className={styles.trustIcon}><TrustIcon kind="shield" /></span>Authorised Saint-Gobain products</li>
          <li><span className={styles.trustIcon}><TrustIcon kind="clock" /></span>Same-day delivery in Pune</li>
          <li><span className={styles.trustIcon}><TrustIcon kind="badge" /></span>Genuine and certified</li>
          <li><span className={styles.trustIcon}><TrustIcon kind="leaf" /></span>Lower carbon footprint</li>
        </ul>

        {productsLoading ? (
          <div className={`${styles.cards} ${styles.productsMessage}`}>Loading products…</div>
        ) : products.length > 0 ? (
          <div className={`${styles.cards} ${products.length > 4 ? styles.carouselCards : ""}`}>
            {products.length > 4 ? (
              <>
                <Swiper
                  modules={[Autoplay]}
                  onSwiper={(swiper) => { productSwiper.current = swiper; }}
                  slidesPerView={4}
                  slidesPerGroup={1}
                  spaceBetween={14}
                  loop
                  speed={800}
                  autoplay={{ delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                  breakpoints={{
                    0: { slidesPerView: 2, spaceBetween: 8 },
                    721: { slidesPerView: 4, spaceBetween: 12 },
                    1101: { slidesPerView: 4, spaceBetween: 14 },
                  }}
                >
                  {products.map((product, index) => (
                    <SwiperSlide key={product.variantId || product.productId || product.slug || index}>
                      {renderProductCard(product, index)}
                    </SwiperSlide>
                  ))}
                </Swiper>
                <button className={`${styles.carouselArrow} ${styles.carouselPrev}`} type="button" aria-label="Previous products" onClick={() => productSwiper.current?.slidePrev()}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
                </button>
                <button className={`${styles.carouselArrow} ${styles.carouselNext}`} type="button" aria-label="Next products" onClick={() => productSwiper.current?.slideNext()}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                </button>
              </>
            ) : products.slice(0, 4).map(renderProductCard)}
          </div>
        ) : (
          <div className={`${styles.cards} ${styles.productsMessage}`}>
            {productsError ? "Could not load products right now." : "No products available right now."}
          </div>
        )}

        <Link className={styles.shop} href="/products">Shop Same-Day Products <span aria-hidden="true">→</span></Link>
        <form className={styles.pinForm} onSubmit={checkPin}>
          <span className={styles.locationIcon} aria-hidden="true">●</span>
          <label htmlFor="store-banner-pin">Check delivery at your location</label>
          <input id="store-banner-pin" inputMode="numeric" maxLength={6} value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, "").slice(0, 6)); setHasCheckedPin(false); }} placeholder="Enter PIN code (e.g. 411001)" autoComplete="postal-code" />
          <button type="submit" disabled={pin.length !== 6 || checkingPin}>{checkingPin ? "Checking…" : "Check"}</button>
          {hasCheckedPin && <p className={`${styles.message} ${deliveryAvailable ? styles.success : styles.error}`} role="status">{deliveryAvailable ? "Available" : "Not Available"}</p>}
        </form>
      </div>
    </section>
  );
}
