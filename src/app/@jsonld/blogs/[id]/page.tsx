import EndPoints from "@/network/EndPoints";
import { normalizePath } from "@/lib/utils";
import JsonLd from "../../JsonLd";

const SITE = "https://hubeco.market";

export default async function BlogJsonLd({ params }: { params: { id: string } }) {
  let blog: any = null;
  try {
    // Same request as the page's generateMetadata, so Next.js reuses it
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/${EndPoints.GETBLOGS}/${encodeURIComponent(params.id)}`,
      { cache: "no-store" }
    );
    if (res.ok) blog = await res.json();
  } catch {
    return null;
  }
  if (!blog?.slug || !blog?.title) return null;

  const url = `${SITE}/blogs/${blog.slug}`;
  const assetURL = process.env.NEXT_PUBLIC_ASSET_URL || "";
  const image = blog.thumbnail
    ? `${assetURL}/${normalizePath(blog.thumbnail).replace(/^\/+/, "")}`
    : undefined;
  const keywords = String(blog.metaKeywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting",
            "@id": `${url}#article`,
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
            headline: blog.title,
            ...(blog.metaDescriptions && { description: blog.metaDescriptions }),
            ...(image && { image: [image] }),
            ...(blog.createdAt && { datePublished: blog.createdAt }),
            ...(blog.updatedAt && { dateModified: blog.updatedAt }),
            // The page shows "Published By: hubeco team", so the schema credits the organization, not a person
            author: { "@id": `${SITE}/#organization`, "@type": "Organization", name: "Hubeco" },
            publisher: { "@id": `${SITE}/#organization` },
            ...(keywords.length && { keywords }),
            inLanguage: "en-IN",
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { name: "Home", item: `${SITE}/` },
              { name: "Blogs", item: `${SITE}/blogs` },
              { name: blog.title, item: url },
            ].map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })),
          },
        ],
      }}
    />
  );
}
