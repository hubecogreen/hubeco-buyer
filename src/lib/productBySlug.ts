// Shared by the product page, its metadata and its JSON-LD (Next.js de-duplicates
// the request). The API follows its own 301 for old product URLs, so data.slug is
// the product's current URL even when an old one was requested.
export async function fetchProductBySlug(slug: string) {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_STORE_BANNER_API_BASE_URL ||
    "https://api.hubeco.market";
  try {
    const res = await fetch(`${baseUrl}/products/shop/${slug}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error("fetchProductBySlug error:", error);
    return null;
  }
}
