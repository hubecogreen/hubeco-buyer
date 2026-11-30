// Shared by the product page, its metadata and its JSON-LD (Next.js de-duplicates
// the request). The API follows its own 301 for old product URLs, so data.slug is
// the product's current URL even when an old one was requested.
export async function fetchProductBySlug(slug: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/products/shop/${slug}`,
    { next: { revalidate: 300 } }
  );
  if (!res.ok) return null;
  return res.json();
}
