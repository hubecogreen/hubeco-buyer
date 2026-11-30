import { loadCategoryPage } from "@/lib/categoryTreeServer";
import { categoryBreadcrumbs, resolvedCategoryPath } from "@/lib/categoryUrls";
import JsonLd from "../../JsonLd";

// First page of products, same query and page size (30) as ProductsList shows
async function fetchCategoryProducts(ids: {
  categoryId?: string;
  subCategoryId?: string;
  childCategoryId?: string;
}) {
  const query = new URLSearchParams({ page: "1", limit: "30" });
  if (ids.categoryId) query.set("categoryId", ids.categoryId);
  if (ids.subCategoryId) query.set("subCategoryId", ids.subCategoryId);
  if (ids.childCategoryId) query.set("childCategories", ids.childCategoryId);
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/products/shop/list?${query}`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    const body = await res.json();
    return Array.isArray(body?.data) ? body.data : [];
  } catch {
    return [];
  }
}

export default async function CategoryJsonLd({ params }: { params: { slugs?: string[] } }) {
  const page = await loadCategoryPage((params.slugs ?? []).join("/"));
  if (page.status !== "ok") return null;
  const { resolved } = page;
  const breadcrumbs = categoryBreadcrumbs(resolved);
  if (!breadcrumbs.length) return null;

  const siteURL = process.env.NEXT_PUBLIC_PROD_URL;
  // ?type= filtered views canonicalise to the subcategory, so the schema always describes the clean URL
  const url = `${siteURL}${resolvedCategoryPath(resolved)}`;
  const node = resolved.childCategory ?? resolved.subCategory ?? resolved.category;
  const name = node?.h1Tag || node?.name;

  const products: any[] = await fetchCategoryProducts({
    categoryId: resolved.category?._id,
    subCategoryId: resolved.subCategory?._id,
    childCategoryId: resolved.childCategory?._id,
  });
  const items = products
    .filter((p) => p?.slug && (p.productName || p.fullName))
    .map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${siteURL}/${p.slug}`,
      name: p.productName || p.fullName,
    }));

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            "@id": `${url}#webpage`,
            url,
            name,
            ...(node?.metaDescription && { description: node.metaDescription }),
            isPartOf: { "@id": `${siteURL}/#website` },
            ...(items.length && { mainEntity: { "@id": `${url}#productlist` } }),
          },
          ...(items.length
            ? [
                {
                  "@type": "ItemList",
                  "@id": `${url}#productlist`,
                  name,
                  itemListOrder: "https://schema.org/ItemListOrderAscending",
                  numberOfItems: items.length,
                  itemListElement: items,
                },
              ]
            : []),
          {
            "@type": "BreadcrumbList",
            itemListElement: [{ name: "Home", href: "/" }, ...breadcrumbs].map((crumb, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: crumb.name,
              item: `${siteURL}${crumb.href === "/" ? "/" : crumb.href}`,
            })),
          },
        ],
      }}
    />
  );
}
