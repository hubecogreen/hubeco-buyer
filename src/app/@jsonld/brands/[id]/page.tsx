import { normalizePath } from "@/lib/utils";
import JsonLd from "../../JsonLd";

const SITE = "https://hubeco.market";
const API = process.env.NEXT_PUBLIC_API_BASE_URL;

async function getJson(url: string) {
  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export default async function VendorJsonLd({ params }: { params: { id: string } }) {
  const id = encodeURIComponent(params.id);
  const [profile, list] = await Promise.all([
    getJson(`${API}/products/vendorProfile/${id}`),
    // Same query and page size (12) as the vendor page's first page of products
    getJson(`${API}/products/shop/list?vendorIdOrSlug=${id}&limit=12&page=1`),
  ]);
  const vendor = profile?.data ?? profile;
  if (!vendor?.companyName || !vendor?.slug) return null;

  const url = `${SITE}/brands/${vendor.slug}`;
  const name = vendor.companyName;
  // The vendor profile API has no description field, so describe the page itself
  const description = `Explore building materials from ${name} on Hubeco. View products, specifications and request quotations.`;
  const logo = vendor.logo
    ? `${process.env.NEXT_PUBLIC_ASSET_URL || ""}/${normalizePath(vendor.logo).replace(/^\/+/, "")}`
    : undefined;
  const products: any[] = Array.isArray(list?.data) ? list.data : [];
  const offers = products
    .filter((p) => p?.slug && (p.productName || p.fullName))
    .map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Product", name: p.productName || p.fullName, url: `${SITE}/${p.slug}` },
    }));

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "ProfilePage",
            "@id": `${url}#webpage`,
            url,
            name: `${name} | Hubeco`,
            description,
            mainEntity: { "@id": `${url}#organization` },
            isPartOf: { "@id": `${SITE}/#website` },
          },
          {
            "@type": "Organization",
            "@id": `${url}#organization`,
            name,
            // url (vendor website) and description left out: the vendor API has neither field yet
            ...(logo && { logo: { "@type": "ImageObject", url: logo } }),
            ...(offers.length && { makesOffer: offers }),
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              // "Brands" matches the breadcrumb shown on the page
              { name: "Home", item: `${SITE}/` },
              { name: "Brands", item: `${SITE}/brands` },
              { name, item: url },
            ].map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })),
          },
        ],
      }}
    />
  );
}
