import ProductPreview from "@/components/product/ProductPage";
import { normalizePath } from "@/lib/utils";
import React from "react";
import { permanentRedirect } from "next/navigation";
import { fetchProductBySlug } from "@/lib/productBySlug";

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").toLowerCase();
const isProductionIndexable =
  apiBaseUrl.length > 0 &&
  !apiBaseUrl.includes("uat") &&
  !apiBaseUrl.includes("dev") &&
  !apiBaseUrl.includes("localhost");

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  try {
    const productData = await fetchProductBySlug(params.slug);
    if (!productData) throw new Error("Product not found");

    const product =
      productData?.selectedVariant || productData?.product?.variants[0];
    const assetURL = process.env.NEXT_PUBLIC_ASSET_URL || "";
    const metaImages = product?.meta?.metaImage || [];

    const baseTitle = String(
      product?.meta?.metaTitle?.trim() ||
        (product?.variantName && product.variantName !== "Default"
          ? product.variantName
          : product?.productName) ||
        ""
    )
      .replace(/\s+/g, " ")
      .trim();
    // Meta titles may already end with the brand; add it only when missing
    const title = /\|\s*hubeco$/i.test(baseTitle)
      ? baseTitle.replace(/\s*\|\s*hubeco$/i, " | Hubeco")
      : `${baseTitle} | Hubeco`;
    const description =
      product?.meta?.metaDescription ||
      product?.meta?.description ||
      "Marketplace for green building materials. India's biggest online store for green building materials...";

    const keywords =
      product?.meta?.metaKeywords ||
      product?.meta?.metaWords ||
      "Green building materials, sustainable building materials, eco-friendly construction, etc.";

    const canonicalUrl = `https://hubeco.market/${productData?.slug || params.slug}`;

    const images =
      metaImages.length > 0
        ? metaImages.map((img: string) => {
            const path = normalizePath(img);
            return {
              url: `${assetURL}/${path}`,
              alt: product?.productName || "Hubeco Product Image",
            };
          })
        : [
            {
              url: "/images/Admin-2.webp",
              alt: "Hubeco Logo",
            },
          ];

    return {
      title,
      description,
      keywords,
      metadataBase: new URL("https://hubeco.market"),
      alternates: {
        canonical: canonicalUrl,
      },
      robots: {
        index: isProductionIndexable,
        follow: isProductionIndexable,
        nocache: false,
        googleBot: {
          index: isProductionIndexable,
          follow: isProductionIndexable,
          noimageindex: false,
        },
      },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        type: "article",
        siteName: "Hubeco",
        images,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: images.map((img: { url: any }) => img.url),
      },
      other: {
        "theme-color": "#ffffff",
      },
    };
  } catch (error) {
    console.error("Error fetching product data:", error);
  }
}

const Page = async ({ params }: { params: { slug: string } }) => {
  let productData = null;
  try {
    productData = await fetchProductBySlug(params.slug);
  } catch (error) {
    console.error("Error fetching product in Page:", error);
  }

  // Old or differently-cased product URL: send visitors and search engines to the current one
  if (productData?.slug && productData.slug !== params.slug) {
    permanentRedirect(`/${productData.slug}`);
  }

  // JSON-LD for this page is rendered in app/@jsonld/[slug] (outside MainLayout, so it is in the server HTML)
  return <ProductPreview {...params} />;
};

export default Page;
